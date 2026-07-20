import {
  NotFoundException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

import * as bcrypt from 'bcrypt';
import { Prisma } from '../../../generated/prisma/client';

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    const updateValues: Prisma.UserUpdateInput = {};

    if (dto.email !== undefined && dto.email !== user.email) {
      const emailOwner = await this.prisma.user.findUnique({
        where: { email: dto.email },
        select: {
          id: true,
        },
      });

      if (emailOwner && emailOwner.id !== id)
        throw new ConflictException('Email ya registrado');
      updateValues.email = dto.email;
    }

    if (dto.password !== undefined)
      updateValues.password = await bcrypt.hash(dto.password, 12);
    if (dto.name !== undefined) updateValues.name = dto.name;

    try {
      return await this.prisma.user.update({
        where: { id },
        data: updateValues,
        select: USER_PUBLIC_SELECT,
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('El email ya está registrado');
      }
      throw error;
    }
  }

  async findOne(id: number) {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: USER_PUBLIC_SELECT,
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return user;
  }

  async create(createUserDto: CreateUserDto) {
    const userDb = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });
    if (userDb) {
      throw new ConflictException('Email existe');
    }
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    try {
      return await this.prisma.user.create({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
          password: hashedPassword,
        },
        select: USER_PUBLIC_SELECT,
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('El email ya existe');
      }

      throw error;
    }
  }

  async remove  (id:number){
    const user = await  this.findOne(id);
    return await this.prisma.user.update({
      where: { id },
      data: {deletedAt: new Date() },
      select: USER_PUBLIC_SELECT,
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      where:{ deletedAt:null},
      orderBy: {
        createdAt: 'desc',
      },
      select: USER_PUBLIC_SELECT,
    });
  }

  async findByEmailForAuth(email:string) {
    return this.prisma.user.findFirst({
      where:{
        email,
        deletedAt:null
      },
      select:{
        id:true,
        name:true,
        email:true,
        password:true,
        updatedAt:true,
        createdAt:true,
      }
    })

  }
}
