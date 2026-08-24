import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Proveedor } from '../../suppliers/entities/proveedor.entity';
import { Usuario } from '../../users/entities/usuario.entity';
import { DetalleEntrada } from './detalle-entrada.entity';

@Entity({ name: 'entradas' })
export class Entrada {
  @PrimaryGeneratedColumn({ name: 'id_entrada' }) idEntrada!: number;
  @Column({ name: 'id_proveedor', type: 'integer', nullable: true })
  idProveedor!: number | null;
  @Column({
    name: 'numero_factura',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  numeroFactura!: string | null;
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha!: Date;
  @Column({ name: 'id_usuario', type: 'integer', nullable: true }) idUsuario!:
    number | null;
  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true }) total!:
    string | null;

  @ManyToOne(() => Proveedor, { nullable: true })
  @JoinColumn({ name: 'id_proveedor' })
  proveedor!: Proveedor | null;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'id_usuario' })
  usuario!: Usuario | null;

  @OneToMany(() => DetalleEntrada, (detalle) => detalle.entrada)
  detalles!: DetalleEntrada[];
}
