import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MovementQueryDto } from './dto/movement-query.dto';
import { MovimientoInventario } from './entities/movimiento-inventario.entity';
import { MovementList } from './interfaces/movement-list.interface';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(MovimientoInventario)
    private readonly movementsRepository: Repository<MovimientoInventario>,
  ) {}

  async findAll(query: MovementQueryDto): Promise<MovementList> {
    this.validateDateRange(query);
    const builder = this.movementsRepository
      .createQueryBuilder('movimiento')
      .leftJoinAndSelect('movimiento.producto', 'producto')
      .leftJoinAndSelect('movimiento.usuario', 'usuario')
      .orderBy('movimiento.fecha', 'DESC')
      .addOrderBy('movimiento.idMovimiento', 'DESC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.idProducto !== undefined) {
      builder.andWhere('movimiento.id_producto = :idProducto', {
        idProducto: query.idProducto,
      });
    }
    if (query.tipo !== undefined) {
      builder.andWhere('movimiento.tipo = :tipo', { tipo: query.tipo });
    }
    if (query.idUsuario !== undefined) {
      builder.andWhere('movimiento.id_usuario = :idUsuario', {
        idUsuario: query.idUsuario,
      });
    }
    if (query.buscar) {
      builder.andWhere(
        `(producto.codigo ILIKE :buscar
          OR producto.nombre ILIKE :buscar
          OR movimiento.observacion ILIKE :buscar)`,
        { buscar: `%${query.buscar}%` },
      );
    }
    if (query.desde) {
      builder.andWhere('movimiento.fecha >= CAST(:desde AS date)', {
        desde: query.desde,
      });
    }
    if (query.hasta) {
      builder.andWhere(
        "movimiento.fecha < CAST(:hasta AS date) + INTERVAL '1 day'",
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

  async findOne(idMovimiento: number): Promise<MovimientoInventario> {
    const movimiento = await this.movementsRepository.findOne({
      where: { idMovimiento },
      relations: { producto: true, usuario: true },
    });
    if (!movimiento) {
      throw new NotFoundException(
        `No se encontró el movimiento con ID ${idMovimiento}`,
      );
    }
    return movimiento;
  }

  private validateDateRange(query: MovementQueryDto): void {
    if (query.desde && query.hasta && query.desde > query.hasta) {
      throw new BadRequestException(
        'La fecha desde no puede ser posterior a la fecha hasta',
      );
    }
  }
}
