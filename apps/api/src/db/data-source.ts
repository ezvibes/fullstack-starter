import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { settings } from '../config';
import { databaseOptions } from './options';
export default new DataSource(databaseOptions(settings().databaseUrl));
