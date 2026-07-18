import { Controller, Get, Body, Post, Param, ParseIntPipe, Delete, Patch } from '@nestjs/common';
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';

@Controller('users')
export class UsersController {
	constructor(private readonly usersService: UsersService){}

	@Get()
	findAll(){
		return this.usersService.findAll();
	}

	@Post()
	create(@Body() createUserDto: CreateUserDto){
		return this.usersService.create(createUserDto);
	}
	@Get(':id')
	findOne(@Param('id',ParseIntPipe)id:number){
		return this.usersService.findOne(id);
	}
	@Delete(':id')
	remove(@Param('id',ParseIntPipe)id:number){
		return this.usersService.remove(id);
	}
	@Patch(':id')
	update(@Param('id', ParseIntPipe)id:number,@Body() createUserDto: CreateUserDto){
		return this.usersService.update(id, createUserDto);
	}

}
