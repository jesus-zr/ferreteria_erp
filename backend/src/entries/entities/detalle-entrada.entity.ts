import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Producto } from '../../products/entities/producto.entity';
import { Entrada } from './entrada.entity';

@Entity({ name: 'detalle_entrada' })
export class DetalleEntrada {
  @PrimaryGeneratedColumn({ name: 'id_detalle' }) idDetalle!: number;
  @Column({ name: 'id_entrada', type: 'integer', nullable: true }) idEntrada!:
    number | null;
  @Column({ name: 'id_producto', type: 'integer', nullable: true })
  idProducto!: number | null;
  @Column({ type: 'integer' }) cantidad!: number;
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

  @ManyToOne(() => Entrada, (entrada) => entrada.detalles, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_entrada' })
  entrada!: Entrada | null;

  @ManyToOne(() => Producto, { nullable: true })
  @JoinColumn({ name: 'id_producto' })
  producto!: Producto | null;
}
