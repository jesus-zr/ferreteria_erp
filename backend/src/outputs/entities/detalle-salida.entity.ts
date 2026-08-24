import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Producto } from '../../products/entities/producto.entity';
import { Salida } from './salida.entity';

@Entity({ name: 'detalle_salida' })
export class DetalleSalida {
  @PrimaryGeneratedColumn({ name: 'id_detalle' })
  idDetalle!: number;

  @Column({ name: 'id_salida', type: 'integer', nullable: true })
  idSalida!: number | null;

  @Column({ name: 'id_producto', type: 'integer', nullable: true })
  idProducto!: number | null;

  @Column({ type: 'integer' })
  cantidad!: number;

  @Column({
    name: 'precio_unitario',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  precioUnitario!: string | null;

  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true })
  subtotal!: string | null;

  @ManyToOne(() => Salida, (salida) => salida.detalles, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_salida' })
  salida!: Salida | null;

  @ManyToOne(() => Producto, { nullable: true })
  @JoinColumn({ name: 'id_producto' })
  producto!: Producto | null;
}
