import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Ubicacion } from './ubicacion.entity';

@Entity({ name: 'zonas_almacen' })
export class ZonaAlmacen {
  @PrimaryGeneratedColumn({ name: 'id_zona' })
  idZona!: number;

  @Column({ type: 'varchar', length: 50 })
  nombre!: string;

  @Column({ type: 'text', nullable: true })
  descripcion!: string | null;

  @OneToMany(() => Ubicacion, (ubicacion) => ubicacion.zona)
  ubicaciones?: Ubicacion[];
}
