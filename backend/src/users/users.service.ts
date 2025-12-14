import { Inject, Injectable, InternalServerErrorException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PG_POOL } from '../database/database.constants';
import { Pool } from 'pg';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(@Inject(PG_POOL) private pool: Pool) {}

  async findAll() {
    try {
      const res = await this.pool.query('SELECT * FROM users ORDER BY id ASC');
      return res.rows;
    } catch (err) {
      throw new InternalServerErrorException('Server error');
    }
  }

  async findOne(id: number) {
    try {
      const res = await this.pool.query('SELECT * FROM users WHERE id = $1', [id]);
      if (res.rows.length === 0) throw new NotFoundException('User not found');
      return res.rows[0];
    } catch (err) {
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Server error');
    }
  }

  async create(dto: CreateUserDto) {
    try {
      const { name, email } = dto;
      const emailCheck = await this.pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (emailCheck.rows.length > 0) {
        throw new UnprocessableEntityException('Email already exists');
      }
      const res = await this.pool.query(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
        [name, email],
      );
      return res.rows[0];
    } catch (err) {
      if (err instanceof UnprocessableEntityException) throw err;
      throw new InternalServerErrorException('Something goes wrong while adding a user');
    }
  }

  async update(id: number, dto: UpdateUserDto) {
    try {
      const { name, email } = dto;
      const emailCheck = await this.pool.query('SELECT * FROM users WHERE email = $1 AND id <> $2', [email, id]);
      if (emailCheck.rows.length > 0) {
        throw new UnprocessableEntityException('Email already exists');
      }
      const res = await this.pool.query(
        'UPDATE users SET name=$1, email=$2 WHERE id=$3 RETURNING *',
        [name, email, id],
      );
      if (res.rows.length === 0) throw new NotFoundException('User not found');
      return res.rows[0];
    } catch (err) {
      if (err instanceof UnprocessableEntityException || err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Something goes wrong while updating a user');
    }
  }

  async remove(id: number) {
    try {
      await this.pool.query('DELETE FROM users WHERE id=$1', [id]);
      return;
    } catch (err) {
      throw new InternalServerErrorException('Server error');
    }
  }
}
