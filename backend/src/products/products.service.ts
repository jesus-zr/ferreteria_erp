import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { hasPostgresErrorCode } from '../common/database/postgres-error.util';
import { LocationsService } from '../warehouse/locations.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Producto } from './entities/producto.entity';
import { ProductList } from './interfaces/product-list.interface';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Producto)
    private readonly productsRepository: Repository<Producto>,
    private readonly categoriesService: CategoriesService,
    private readonly locationsService: LocationsService,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Producto> {
    await this.validateRelations(
      createProductDto.idCategoria,
      createProductDto.idUbicacion,
    );
    const stockInicial = createProductDto.stockInicial ?? 0;
    const producto = this.productsRepository.create({
      codigo: createProductDto.codigo,
      nombre: createProductDto.nombre,
      descripcion: createProductDto.descripcion || null,
      idCategoria: createProductDto.idCategoria ?? null,
      idUbicacion: createProductDto.idUbicacion ?? null,
      stockActual: stockInicial,
      stockInicial,
      stockMinimo: createProductDto.stockMinimo ?? 10,
      precioCompra: this.formatMoney(createProductDto.precioCompra),
      precioVenta: this.formatMoney(createProductDto.precioVenta),
      estado: true,
    });

    try {
      const savedProduct = await this.productsRepository.save(producto);
      return this.findOne(savedProduct.idProducto);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async findAll(query: ProductQueryDto): Promise<ProductList> {
    const builder = this.productsRepository
      .createQueryBuilder('producto')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .leftJoinAndSelect('producto.ubicacion', 'ubicacion')
      .leftJoinAndSelect('ubicacion.zona', 'zona')
      .where('producto.estado = :estado', { estado: query.estado })
      .orderBy('producto.nombre', 'ASC')
      .skip((query.pagina - 1) * query.limite)
      .take(query.limite);

    if (query.buscar) {
      builder.andWhere(
        '(producto.codigo ILIKE :buscar OR producto.nombre ILIKE :buscar)',
        { buscar: `%${query.buscar}%` },
      );
    }

    if (query.idCategoria !== undefined) {
      builder.andWhere('producto.id_categoria = :idCategoria', {
        idCategoria: query.idCategoria,
      });
    }

    if (query.idUbicacion !== undefined) {
      builder.andWhere('producto.id_ubicacion = :idUbicacion', {
        idUbicacion: query.idUbicacion,
      });
    }

    if (query.stockBajo === true) {
      builder.andWhere('producto.stock_actual <= producto.stock_minimo');
    }

    const [items, total] = await builder.getManyAndCount();

    return {
      items,
      total,
      pagina: query.pagina,
      limite: query.limite,
      totalPaginas: Math.ceil(total / query.limite),
    };
  }

  async findOne(idProducto: number): Promise<Producto> {
    const producto = await this.productsRepository.findOne({
      where: { idProducto },
      relations: {
        categoria: true,
        ubicacion: { zona: true },
      },
    });

    if (!producto) {
      throw new NotFoundException(
        `No se encontró el producto con ID ${idProducto}`,
      );
    }

    return producto;
  }

  async update(
    idProducto: number,
    updateProductDto: UpdateProductDto,
  ): Promise<Producto> {
    const producto = await this.findOne(idProducto);
    await this.validateRelations(
      updateProductDto.idCategoria,
      updateProductDto.idUbicacion,
    );

    if (updateProductDto.codigo !== undefined) {
      producto.codigo = updateProductDto.codigo;
    }
    if (updateProductDto.nombre !== undefined) {
      producto.nombre = updateProductDto.nombre;
    }
    if (updateProductDto.descripcion !== undefined) {
      producto.descripcion = updateProductDto.descripcion || null;
    }
    if (updateProductDto.idCategoria !== undefined) {
      producto.idCategoria = updateProductDto.idCategoria;
    }
    if (updateProductDto.idUbicacion !== undefined) {
      producto.idUbicacion = updateProductDto.idUbicacion;
    }
    if (updateProductDto.stockMinimo !== undefined) {
      producto.stockMinimo = updateProductDto.stockMinimo;
    }
    if (updateProductDto.precioCompra !== undefined) {
      producto.precioCompra = this.formatMoney(updateProductDto.precioCompra);
    }
    if (updateProductDto.precioVenta !== undefined) {
      producto.precioVenta = this.formatMoney(updateProductDto.precioVenta);
    }

    try {
      await this.productsRepository.save(producto);
      return this.findOne(idProducto);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async deactivate(idProducto: number): Promise<void> {
    const producto = await this.findOne(idProducto);
    producto.estado = false;
    await this.productsRepository.save(producto);
  }

  async reactivate(idProducto: number): Promise<Producto> {
    const producto = await this.findOne(idProducto);
    producto.estado = true;
    await this.productsRepository.save(producto);
    return this.findOne(idProducto);
  }

  private async validateRelations(
    idCategoria?: number | null,
    idUbicacion?: number | null,
  ): Promise<void> {
    if (idCategoria !== undefined && idCategoria !== null) {
      await this.categoriesService.findOne(idCategoria);
    }
    if (idUbicacion !== undefined && idUbicacion !== null) {
      await this.locationsService.findOne(idUbicacion);
    }
  }

  private formatMoney(value?: number | null): string | null {
    return value === undefined || value === null ? null : value.toFixed(2);
  }

  private handleDatabaseError(error: unknown): never {
    if (hasPostgresErrorCode(error, '23505')) {
      throw new ConflictException('Ya existe un producto con ese código');
    }
    throw error;
  }
}
