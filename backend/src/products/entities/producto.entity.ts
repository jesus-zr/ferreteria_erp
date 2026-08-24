import {
  AfterLoad,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Categoria } from '../../categories/entities/categoria.entity';
import { Ubicacion } from '../../warehouse/entities/ubicacion.entity';

export enum EstadoStock {
  SIN_STOCK = 'sin_stock',
  BAJO = 'bajo',
  DISPONIBLE = 'disponible',
}

@Entity({ name: 'productos' })
export class Producto {
  @PrimaryGeneratedColumn({ name: 'id_producto' })
  idProducto!: number;

  @Column({ type: 'varchar', length: 30, unique: true })
  codigo!: string;

  @Column({ type: 'varchar', length: 150 })
  nombre!: string;

  @Column({ type: 'text', nullable: true })
  descripcion!: string | null;

  @Column({ name: 'id_categoria', type: 'integer', nullable: true })
  idCategoria!: number | null;

  @Column({ name: 'id_ubicacion', type: 'integer', nullable: true })
  idUbicacion!: number | null;

  @Column({ name: 'stock_actual', type: 'integer', default: 0 })
  stockActual!: number;

  @Column({ name: 'stock_minimo', type: 'integer', default: 10 })
  stockMinimo!: number;

  @Column({ name: 'stock_inicial', type: 'integer', default: 0 })
  stockInicial!: number;

  @Column({
    name: 'precio_compra',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  precioCompra!: string | null;

  @Column({
    name: 'precio_venta',
    type: 'numeric',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  precioVenta!: string | null;

  @Column({ type: 'boolean', default: true })
  estado!: boolean;

  @Column({
    name: 'fecha_creacion',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaCreacion!: Date;

  @ManyToOne(() => Categoria, { nullable: true })
  @JoinColumn({ name: 'id_categoria' })
  categoria!: Categoria | null;

  @ManyToOne(() => Ubicacion, { nullable: true })
  @JoinColumn({ name: 'id_ubicacion' })
  ubicacion!: Ubicacion | null;

  estadoStock!: EstadoStock;

  @AfterLoad()
  calculateStockStatus(): void {
    if (this.stockActual <= 0) {
      this.estadoStock = EstadoStock.SIN_STOCK;
    } else if (this.stockActual <= this.stockMinimo) {
      this.estadoStock = EstadoStock.BAJO;
    } else {
      this.estadoStock = EstadoStock.DISPONIBLE;
    }
  }
}
