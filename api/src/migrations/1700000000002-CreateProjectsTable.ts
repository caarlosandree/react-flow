import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

/**
 * Migration para criar a tabela de projetos.
 * 
 * Cria a estrutura de projetos/bots com relacionamento
 * com a tabela de usuários.
 */
export class CreateProjectsTable1700000000002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'projects',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'gen_random_uuid()',
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'isPublished',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'publishedUrl',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'userId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true
    );

    // Foreign key para users
    await queryRunner.createForeignKey(
      'projects',
      new TableForeignKey({
        columnNames: ['userId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
        name: 'FK_PROJECTS_USER_ID',
      })
    );

    // Índice para busca por usuário
    await queryRunner.createIndex(
      'projects',
      new TableIndex({
        name: 'IDX_PROJECTS_USER_ID',
        columnNames: ['userId'],
      })
    );

    // Índice para projetos publicados
    await queryRunner.createIndex(
      'projects',
      new TableIndex({
        name: 'IDX_PROJECTS_IS_PUBLISHED',
        columnNames: ['isPublished'],
      })
    );

    // Índice composto para busca de projetos do usuário ordenados por data
    await queryRunner.createIndex(
      'projects',
      new TableIndex({
        name: 'IDX_PROJECTS_USER_CREATED',
        columnNames: ['userId', 'createdAt'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('projects', 'IDX_PROJECTS_USER_CREATED');
    await queryRunner.dropIndex('projects', 'IDX_PROJECTS_IS_PUBLISHED');
    await queryRunner.dropIndex('projects', 'IDX_PROJECTS_USER_ID');
    await queryRunner.dropForeignKey('projects', 'FK_PROJECTS_USER_ID');
    await queryRunner.dropTable('projects');
  }
}

