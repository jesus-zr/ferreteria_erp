import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { hasPostgresErrorCode } from '../common/database/postgres-error.util';
import { CategoryQueryDto } from './dto/category-query.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Categoria } from './entities/categoria.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriesRepository: Repository<Categoria>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Categoria> {
    const categoria = this.categoriesRepository.create({
      nombre: createCategoryDto.nombre,
      descripcion: createCategoryDto.descripcion || null,
    });

    try {
      return await this.categoriesRepository.save(categoria);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  findAll(query: CategoryQueryDto): Promise<Categoria[]> {
    return this.categoriesRepository.find({
      where: query.buscar ? { nombre: ILike(`%${query.buscar}%`) } : undefined,
      order: { nombre: 'ASC' },
    });
  }

  async findOne(idCategoria: number): Promise<Categoria> {
    const categoria = await this.categoriesRepository.findOneBy({
      idCategoria,
    });

    if (!categoria) {
      throw new NotFoundException(
        `No se encontró la categoría con ID ${idCategoria}`,
      );
    }

    return categoria;
  }

  async update(
    idCategoria: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Categoria> {
    const categoria = await this.findOne(idCategoria);

    this.categoriesRepository.merge(categoria, {
      ...updateCategoryDto,
      descripcion:
        updateCategoryDto.descripcion === undefined
          ? categoria.descripcion
          : updateCategoryDto.descripcion || null,
    });

    try {
      return await this.categoriesRepository.save(categoria);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async remove(idCategoria: number): Promise<void> {
    const categoria = await this.findOne(idCategoria);

    try {
      await this.categoriesRepository.remove(categoria);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  private handleDatabaseError(error: unknown): never {
    if (hasPostgresErrorCode(error, '23505')) {
      throw new ConflictException('Ya existe una categoría con ese nombre');
    }

    if (hasPostgresErrorCode(error, '23503')) {
      throw new ConflictException(
        'No se puede eliminar la categoría porque tiene productos asociados',
      );
    }

    throw error;
  }
}
