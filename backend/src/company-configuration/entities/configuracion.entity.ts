import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'configuracion' })
export class Configuracion {
  @PrimaryGeneratedColumn({ name: 'id_configuracion' })
  idConfiguracion!: number;

  @Column({
    name: 'nombre_empresa',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  nombreEmpresa!: string | null;

  @Column({ type: 'varchar', length: 11, nullable: true })
  ruc!: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  moneda!: string | null;

  @Column({ name: 'zona_horaria', type: 'varchar', length: 50, nullable: true })
  zonaHoraria!: string | null;

  @Column({ type: 'text', nullable: true })
  direccion!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  correo!: string | null;
}
