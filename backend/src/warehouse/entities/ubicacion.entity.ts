import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ZonaAlmacen } from './zona-almacen.entity';

@Entity({ name: 'ubicaciones' })
export class Ubicacion {
  @PrimaryGeneratedColumn({ name: 'id_ubicacion' })
  idUbicacion!: number;

  @Column({ name: 'id_zona', type: 'integer', nullable: true })
  idZona!: number | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  estante!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  nivel!: string | null;

  @ManyToOne(() => ZonaAlmacen, (zona) => zona.ubicaciones, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_zona' })
  zona!: ZonaAlmacen | null;
}
