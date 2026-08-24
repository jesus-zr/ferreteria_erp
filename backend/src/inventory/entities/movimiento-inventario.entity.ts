import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Producto } from '../../products/entities/producto.entity';
import { Usuario } from '../../users/entities/usuario.entity';

export enum TipoMovimiento {
  ENTRADA = 'entrada',
  SALIDA = 'salida',
}

@Entity({ name: 'movimientos_inventario' })
export class MovimientoInventario {
  @PrimaryGeneratedColumn({ name: 'id_movimiento' }) idMovimiento!: number;
  @Column({ name: 'id_producto', type: 'integer', nullable: true })
  idProducto!: number | null;
  @Column({ type: 'enum', enum: TipoMovimiento, enumName: 'tipo_movimiento' })
  tipo!: TipoMovimiento;
  @Column({ type: 'integer' }) cantidad!: number;
  @Column({ name: 'stock_anterior', type: 'integer', nullable: true })
  stockAnterior!: number | null;
  @Column({ name: 'stock_nuevo', type: 'integer', nullable: true })
  stockNuevo!: number | null;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha!: Date;
  @Column({ type: 'text', nullable: true }) observacion!: string | null;
  @Column({ name: 'id_usuario', type: 'integer', nullable: true }) idUsuario!:
    number | null;

  @ManyToOne(() => Producto, { nullable: true })
  @JoinColumn({ name: 'id_producto' })
  producto!: Producto | null;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'id_usuario' })
  usuario!: Usuario | null;
}
