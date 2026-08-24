import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'proveedores' })
export class Proveedor {
  @PrimaryGeneratedColumn({ name: 'id_proveedor' })
  idProveedor!: number;

  @Column({ name: 'razon_social', type: 'varchar', length: 150 })
  razonSocial!: string;

  @Column({ type: 'varchar', length: 11, nullable: true })
  ruc!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefono!: string | null;

  @Column({ type: 'text', nullable: true })
  direccion!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  correo!: string | null;
}
