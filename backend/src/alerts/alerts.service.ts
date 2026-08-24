import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Producto } from '../products/entities/producto.entity';
import { AlertQueryDto } from './dto/alert-query.dto';
import { AlertaStock, TipoAlertaStock } from './entities/alerta-stock.entity';
import { AlertList } from './interfaces/alert-list.interface';

@Injectable()
export class AlertsService {
  constructor(
    @InjectRepository(AlertaStock)
    private readonly alertsRepository: Repository<AlertaStock>,
  ) {}

  async findAll(query: AlertQueryDto): Promise<AlertList> {
    const builder = this.alertsRepository
      .createQueryBuilder('alerta')
      .leftJoinAndSelect('alerta.producto', 'producto')
      .orderBy('alerta.atendida', 'ASC')
      .addOrderBy('alerta.fecha', 'DESC')
      .addOrderBy('alerta.idAlerta', 'DESC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.idProducto !== undefined) {
      builder.andWhere('alerta.id_producto = :idProducto', {
        idProducto: query.idProducto,
      });
    }
    if (query.tipoAlerta !== undefined) {
      builder.andWhere('alerta.tipo_alerta = :tipoAlerta', {
        tipoAlerta: query.tipoAlerta,
      });
    }
    if (query.atendida !== undefined) {
      builder.andWhere('alerta.atendida = :atendida', {
        atendida: query.atendida,
      });
    }
    if (query.buscar) {
      builder.andWhere(
        `(producto.codigo ILIKE :buscar
          OR producto.nombre ILIKE :buscar
          OR alerta.mensaje ILIKE :buscar)`,
        { buscar: `%${query.buscar}%` },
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

  async findOne(idAlerta: number): Promise<AlertaStock> {
    const alerta = await this.alertsRepository.findOne({
      where: { idAlerta },
      relations: { producto: true },
    });
    if (!alerta) {
      throw new NotFoundException(
        `No se encontró la alerta con ID ${idAlerta}`,
      );
    }
    return alerta;
  }

  async attend(idAlerta: number): Promise<AlertaStock> {
    const alerta = await this.findOne(idAlerta);
    if (!alerta.atendida) {
      alerta.atendida = true;
      await this.alertsRepository.save(alerta);
    }
    return this.findOne(idAlerta);
  }

  async synchronizeStock(
    manager: EntityManager,
    producto: Producto,
  ): Promise<void> {
    const repository = manager.getRepository(AlertaStock);

    if (producto.stockActual > producto.stockMinimo) {
      await repository.update(
        { idProducto: producto.idProducto, atendida: false },
        { atendida: true },
      );
      return;
    }

    const tipoAlerta =
      producto.stockActual <= 0
        ? TipoAlertaStock.SIN_STOCK
        : TipoAlertaStock.STOCK_BAJO;
    const pendingAlert = await repository.findOne({
      where: { idProducto: producto.idProducto, atendida: false },
      order: { fecha: 'DESC', idAlerta: 'DESC' },
    });
    const mensaje = this.buildMessage(producto, tipoAlerta);

    if (pendingAlert) {
      pendingAlert.tipoAlerta = tipoAlerta;
      pendingAlert.mensaje = mensaje;
      pendingAlert.fecha = new Date();
      await repository.save(pendingAlert);
      return;
    }

    await repository.save(
      repository.create({
        idProducto: producto.idProducto,
        tipoAlerta,
        mensaje,
        atendida: false,
      }),
    );
  }

  private buildMessage(
    producto: Producto,
    tipoAlerta: TipoAlertaStock,
  ): string {
    if (tipoAlerta === TipoAlertaStock.SIN_STOCK) {
      return `El producto ${producto.codigo} - ${producto.nombre} se quedó sin stock`;
    }
    return `Stock bajo para ${producto.codigo} - ${producto.nombre}: actual ${producto.stockActual}, mínimo ${producto.stockMinimo}`;
  }
}
