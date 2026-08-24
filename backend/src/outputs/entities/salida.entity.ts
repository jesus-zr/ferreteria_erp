import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Usuario } from '../../users/entities/usuario.entity';
import { DetalleSalida } from './detalle-salida.entity';

@Entity({ name: 'salidas' })
export class Salida {
  @PrimaryGeneratedColumn({ name: 'id_salida' })
  idSalida!: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha!: Date;

  @Column({ name: 'id_usuario', type: 'integer', nullable: true })
  idUsuario!: number | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  total!: string | null;

  @ManyToOne(() => Usuario, { nullable: true })
  @JoinColumn({ name: 'id_usuario' })
  usuario!: Usuario | null;

  @OneToMany(() => DetalleSalida, (detalle) => detalle.salida)
  detalles!: DetalleSalida[];
}
