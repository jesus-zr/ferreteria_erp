import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolUsuario } from '../users/entities/usuario.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Producto } from './entities/producto.entity';
import { ProductList } from './interfaces/product-list.interface';
import { ProductsService } from './products.service';

@Controller('productos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
  create(@Body() createProductDto: CreateProductDto): Promise<Producto> {
    return this.productsService.create(createProductDto);
  }

  @Get()
  findAll(@Query() query: ProductQueryDto): Promise<ProductList> {
    return this.productsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Producto> {
    return this.productsService.findOne(id);
  }

  @Patch(':id/reactivar')
  @Roles(RolUsuario.ADMINISTRADOR)
  reactivate(@Param('id', ParseIntPipe) id: number): Promise<Producto> {
    return this.productsService.reactivate(id);
  }

  @Patch(':id')
  @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.ALMACEN)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ): Promise<Producto> {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Roles(RolUsuario.ADMINISTRADOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  deactivate(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.productsService.deactivate(id);
  }
}
