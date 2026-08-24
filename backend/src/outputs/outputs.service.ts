import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { AlertsService } from '../alerts/alerts.service';
import {
  MovimientoInventario,
  TipoMovimiento,
} from '../inventory/entities/movimiento-inventario.entity';
import { Producto } from '../products/entities/producto.entity';
import { Usuario } from '../users/entities/usuario.entity';
import {
  CreateOutputDetailDto,
  CreateOutputDto,
} from './dto/create-output.dto';
import { OutputQueryDto } from './dto/output-query.dto';
import { DetalleSalida } from './entities/detalle-salida.entity';
import { Salida } from './entities/salida.entity';
import { OutputList } from './interfaces/output-list.interface';

const MAX_SUBTOTAL_CENTS = 9_999_999_999;
const MAX_TOTAL_CENTS = 999_999_999_999;

@Injectable()
export class OutputsService {
  constructor(
    @InjectRepository(Salida)
    private readonly outputsRepository: Repository<Salida>,
    private readonly dataSource: DataSource,
    private readonly alertsService: AlertsService,
  ) {}

  async create(dto: CreateOutputDto, idUsuario: number): Promise<Salida> {
    this.ensureProductsAreUnique(dto.detalles);

    const idSalida = await this.dataSource.transaction(async (manager) => {
      await this.validateUser(manager, idUsuario);
      const salida = await manager.save(
        manager.create(Salida, {
          idUsuario,
          total: '0.00',
        }),
      );

      let totalCents = 0;
      const orderedDetails = [...dto.detalles].sort(
        (first, second) => first.idProducto - second.idProducto,
      );
      for (const detail of orderedDetails) {
        totalCents += await this.registerDetail(manager, salida, detail);
        if (totalCents > MAX_TOTAL_CENTS) {
          throw new BadRequestException(
            'El total de la salida supera el límite permitido',
          );
        }
      }

      salida.total = this.formatCents(totalCents);
      await manager.save(salida);
      return salida.idSalida;
    });

    return this.findOne(idSalida);
  }

  async findAll(query: OutputQueryDto): Promise<OutputList> {
    this.validateDateRange(query);
    const builder = this.outputsRepository
      .createQueryBuilder('salida')
      .leftJoinAndSelect('salida.usuario', 'usuario')
      .orderBy('salida.fecha', 'DESC')
      .addOrderBy('salida.idSalida', 'DESC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.idUsuario !== undefined) {
      builder.andWhere('salida.id_usuario = :idUsuario', {
        idUsuario: query.idUsuario,
      });
    }
    if (query.desde) {
      builder.andWhere('salida.fecha >= CAST(:desde AS date)', {
        desde: query.desde,
      });
    }
    if (query.hasta) {
      builder.andWhere(
        "salida.fecha < CAST(:hasta AS date) + INTERVAL '1 day'",
        { hasta: query.hasta },
      );
    }

    const [items, total] = await builder.getManyAndCount();
    return {
      items,
      total,
      pagina: query.pagina,
      limite: query.limite,
      totalPaginas: Math.ceil(total / query.limite),
    };
  }

  async findOne(idSalida: number): Promise<Salida> {
    const salida = await this.outputsRepository.findOne({
      where: { idSalida },
      relations: {
        usuario: true,
        detalles: { producto: true },
      },
    });
    if (!salida) {
      throw new NotFoundException(
        `No se encontró la salida con ID ${idSalida}`,
      );
    }
    return salida;
  }

  private async registerDetail(
    manager: EntityManager,
    salida: Salida,
    detail: CreateOutputDetailDto,
  ): Promise<number> {
    const producto = await manager
      .getRepository(Producto)
      .createQueryBuilder('producto')
      .setLock('pessimistic_write')
      .where('producto.id_producto = :idProducto', {
        idProducto: detail.idProducto,
      })
      .getOne();

    if (!producto) {
      throw new NotFoundException(
        `No se encontró el producto con ID ${detail.idProducto}`,
      );
    }
    if (!producto.estado) {
      throw new ConflictException(
        `El producto ${producto.codigo} está inactivo y no puede venderse`,
      );
    }
    if (producto.precioVenta === null) {
      throw new ConflictException(
        `El producto ${producto.codigo} no tiene precio de venta`,
      );
    }
    if (producto.stockActual < detail.cantidad) {
      throw new ConflictException(
        `Stock insuficiente para ${producto.codigo}: disponible ${producto.stockActual}, solicitado ${detail.cantidad}`,
      );
    }

    const unitPriceCents = this.toCents(producto.precioVenta);
    const subtotalCents = unitPriceCents * detail.cantidad;
    if (subtotalCents > MAX_SUBTOTAL_CENTS) {
      throw new BadRequestException(
        `El subtotal del producto ${producto.codigo} supera el límite permitido`,
      );
    }

    const stockAnterior = producto.stockActual;
    const stockNuevo = stockAnterior - detail.cantidad;
    await manager.save(
      manager.create(DetalleSalida, {
        idSalida: salida.idSalida,
        idProducto: producto.idProducto,
        cantidad: detail.cantidad,
        precioUnitario: this.formatCents(unitPriceCents),
        subtotal: this.formatCents(subtotalCents),
      }),
    );

    producto.stockActual = stockNuevo;
    await manager.save(producto);
    await this.alertsService.synchronizeStock(manager, producto);

    await manager.save(
      manager.create(MovimientoInventario, {
        idProducto: producto.idProducto,
        tipo: TipoMovimiento.SALIDA,
        cantidad: detail.cantidad,
        stockAnterior,
        stockNuevo,
        observacion: `Salida #${salida.idSalida}`,
        idUsuario: salida.idUsuario,
      }),
    );

    return subtotalCents;
  }

  private async validateUser(
    manager: EntityManager,
    idUsuario: number,
  ): Promise<void> {
    const userExists = await manager.existsBy(Usuario, { idUsuario });
    if (!userExists) {
      throw new NotFoundException('No se encontró el usuario autenticado');
    }
  }

  private ensureProductsAreUnique(details: CreateOutputDetailDto[]): void {
    const ids = details.map((detail) => detail.idProducto);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException(
        'Un producto no puede repetirse en los detalles de la salida',
      );
    }
  }

  private validateDateRange(query: OutputQueryDto): void {
    if (query.desde && query.hasta && query.desde > query.hasta) {
      throw new BadRequestException(
        'La fecha desde no puede ser posterior a la fecha hasta',
      );
    }
  }

  private toCents(value: string): number {
    return Math.round(Number(value) * 100);
  }

  private formatCents(cents: number): string {
    return (cents / 100).toFixed(2);
  }
}
