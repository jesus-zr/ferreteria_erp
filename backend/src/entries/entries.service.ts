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
import { Proveedor } from '../suppliers/entities/proveedor.entity';
import { Usuario } from '../users/entities/usuario.entity';
import { CreateEntryDetailDto, CreateEntryDto } from './dto/create-entry.dto';
import { EntryQueryDto } from './dto/entry-query.dto';
import { DetalleEntrada } from './entities/detalle-entrada.entity';
import { Entrada } from './entities/entrada.entity';
import { EntryList } from './interfaces/entry-list.interface';

const MAX_SUBTOTAL_CENTS = 9_999_999_999;
const MAX_TOTAL_CENTS = 999_999_999_999;
const MAX_POSTGRES_INTEGER = 2_147_483_647;

@Injectable()
export class EntriesService {
  constructor(
    @InjectRepository(Entrada)
    private readonly entriesRepository: Repository<Entrada>,
    private readonly dataSource: DataSource,
    private readonly alertsService: AlertsService,
  ) {}

  async create(dto: CreateEntryDto, idUsuario: number): Promise<Entrada> {
    this.ensureProductsAreUnique(dto.detalles);
    const totalCents = this.calculateTotalCents(dto.detalles);

    const idEntrada = await this.dataSource.transaction(async (manager) => {
      await this.validateRelations(manager, dto.idProveedor, idUsuario);
      const entrada = await manager.save(
        manager.create(Entrada, {
          idProveedor: dto.idProveedor ?? null,
          numeroFactura: dto.numeroFactura || null,
          idUsuario,
          total: this.formatCents(totalCents),
        }),
      );

      const orderedDetails = [...dto.detalles].sort(
        (first, second) => first.idProducto - second.idProducto,
      );
      for (const detail of orderedDetails) {
        await this.registerDetail(manager, entrada, detail);
      }
      return entrada.idEntrada;
    });

    return this.findOne(idEntrada);
  }

  async findAll(query: EntryQueryDto): Promise<EntryList> {
    this.validateDateRange(query);
    const builder = this.entriesRepository
      .createQueryBuilder('entrada')
      .leftJoinAndSelect('entrada.proveedor', 'proveedor')
      .leftJoinAndSelect('entrada.usuario', 'usuario')
      .orderBy('entrada.fecha', 'DESC')
      .addOrderBy('entrada.idEntrada', 'DESC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.idProveedor !== undefined) {
      builder.andWhere('entrada.id_proveedor = :idProveedor', {
        idProveedor: query.idProveedor,
      });
    }
    if (query.numeroFactura) {
      builder.andWhere('entrada.numero_factura ILIKE :numeroFactura', {
        numeroFactura: `%${query.numeroFactura}%`,
      });
    }
    if (query.desde) {
      builder.andWhere('entrada.fecha >= CAST(:desde AS date)', {
        desde: query.desde,
      });
    }
    if (query.hasta) {
      builder.andWhere(
        "entrada.fecha < CAST(:hasta AS date) + INTERVAL '1 day'",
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

  async findOne(idEntrada: number): Promise<Entrada> {
    const entrada = await this.entriesRepository.findOne({
      where: { idEntrada },
      relations: {
        proveedor: true,
        usuario: true,
        detalles: { producto: true },
      },
    });
    if (!entrada) {
      throw new NotFoundException(
        `No se encontró la entrada con ID ${idEntrada}`,
      );
    }
    return entrada;
  }

  private async registerDetail(
    manager: EntityManager,
    entrada: Entrada,
    detail: CreateEntryDetailDto,
  ): Promise<void> {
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
        `El producto ${producto.codigo} está inactivo y no puede recibir stock`,
      );
    }

    const stockAnterior = producto.stockActual;
    const stockNuevo = stockAnterior + detail.cantidad;
    if (stockNuevo > MAX_POSTGRES_INTEGER) {
      throw new BadRequestException(
        `El stock del producto ${producto.codigo} supera el límite permitido`,
      );
    }

    const unitPriceCents = this.toCents(detail.precioUnitario);
    const subtotalCents = unitPriceCents * detail.cantidad;
    await manager.save(
      manager.create(DetalleEntrada, {
        idEntrada: entrada.idEntrada,
        idProducto: producto.idProducto,
        cantidad: detail.cantidad,
        precioUnitario: this.formatCents(unitPriceCents),
        subtotal: this.formatCents(subtotalCents),
      }),
    );

    producto.stockActual = stockNuevo;
    producto.precioCompra = this.formatCents(unitPriceCents);
    await manager.save(producto);
    await this.alertsService.synchronizeStock(manager, producto);

    await manager.save(
      manager.create(MovimientoInventario, {
        idProducto: producto.idProducto,
        tipo: TipoMovimiento.ENTRADA,
        cantidad: detail.cantidad,
        stockAnterior,
        stockNuevo,
        observacion: this.buildObservation(entrada),
        idUsuario: entrada.idUsuario,
      }),
    );
  }

  private async validateRelations(
    manager: EntityManager,
    idProveedor: number | null | undefined,
    idUsuario: number,
  ): Promise<void> {
    if (idProveedor !== undefined && idProveedor !== null) {
      const supplierExists = await manager.existsBy(Proveedor, { idProveedor });
      if (!supplierExists) {
        throw new NotFoundException(
          `No se encontró el proveedor con ID ${idProveedor}`,
        );
      }
    }
    const userExists = await manager.existsBy(Usuario, { idUsuario });
    if (!userExists) {
      throw new NotFoundException('No se encontró el usuario autenticado');
    }
  }

  private ensureProductsAreUnique(details: CreateEntryDetailDto[]): void {
    const ids = details.map((detail) => detail.idProducto);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException(
        'Un producto no puede repetirse en los detalles de la entrada',
      );
    }
  }

  private calculateTotalCents(details: CreateEntryDetailDto[]): number {
    let totalCents = 0;
    for (const detail of details) {
      const subtotalCents =
        this.toCents(detail.precioUnitario) * detail.cantidad;
      if (subtotalCents > MAX_SUBTOTAL_CENTS) {
        throw new BadRequestException(
          `El subtotal del producto ${detail.idProducto} supera el límite permitido`,
        );
      }
      totalCents += subtotalCents;
    }
    if (totalCents > MAX_TOTAL_CENTS) {
      throw new BadRequestException(
        'El total de la entrada supera el límite permitido',
      );
    }
    return totalCents;
  }

  private validateDateRange(query: EntryQueryDto): void {
    if (query.desde && query.hasta && query.desde > query.hasta) {
      throw new BadRequestException(
        'La fecha desde no puede ser posterior a la fecha hasta',
      );
    }
  }

  private buildObservation(entrada: Entrada): string {
    const invoice = entrada.numeroFactura
      ? ` - Factura ${entrada.numeroFactura}`
      : '';
    return `Entrada #${entrada.idEntrada}${invoice}`;
  }

  private toCents(value: number): number {
    return Math.round(value * 100);
  }

  private formatCents(cents: number): string {
    return (cents / 100).toFixed(2);
  }
}
