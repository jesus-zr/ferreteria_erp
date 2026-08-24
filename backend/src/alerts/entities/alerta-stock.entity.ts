import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Producto } from '../../products/entities/producto.entity';

export enum TipoAlertaStock {
  STOCK_BAJO = 'stock_bajo',
  SIN_STOCK = 'sin_stock',
}

@Entity({ name: 'alertas_stock' })
export class AlertaStock {
  @PrimaryGeneratedColumn({ name: 'id_alerta' })
  idAlerta!: number;

  @Column({ name: 'id_producto', type: 'integer', nullable: true })
  idProducto!: number | null;

  @Column({ name: 'tipo_alerta', type: 'varchar', length: 20, nullable: true })
  tipoAlerta!: TipoAlertaStock | null;

  @Column({ type: 'text', nullable: true })
  mensaje!: string | null;

  @Column({ type: 'boolean', default: false })
  atendida!: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha!: Date;

  @ManyToOne(() => Producto, { nullable: true })
  @JoinColumn({ name: 'id_producto' })
  producto!: Producto | null;
}
