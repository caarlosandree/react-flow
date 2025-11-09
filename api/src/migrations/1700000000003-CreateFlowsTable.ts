import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

/**
 * Migration para criar a tabela de fluxos.
 * 
 * Cria a estrutura de definições de fluxo (JSON do React Flow)
 * com relacionamento com a tabela de projetos.
 */
export class CreateFlowsTable1700000000003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'flows',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'gen_random_uuid()',
          },
          {
            name: 'definition',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'version',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'projectId',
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

    // Foreign key para projects
    await queryRunner.createForeignKey(
      'flows',
      new TableForeignKey({
        columnNames: ['projectId'],
        referencedColumnNames: ['id'],
        referencedTableName: 'projects',
        onDelete: 'CASCADE',
        name: 'FK_FLOWS_PROJECT_ID',
      })
    );

    // Índice para busca por projeto
    await queryRunner.createIndex(
      'flows',
      new TableIndex({
        name: 'IDX_FLOWS_PROJECT_ID',
        columnNames: ['projectId'],
      })
    );

    // Índice para fluxo ativo por projeto
    await queryRunner.createIndex(
      'flows',
      new TableIndex({
        name: 'IDX_FLOWS_PROJECT_ACTIVE',
        columnNames: ['projectId', 'isActive'],
      })
    );

    // Índice GIN para busca eficiente em campos JSONB
    await queryRunner.query(
      `CREATE INDEX IDX_FLOWS_DEFINITION_GIN ON flows USING GIN (definition)`
    );

    // Índice composto para busca de fluxos do projeto ordenados por data
    await queryRunner.createIndex(
      'flows',
      new TableIndex({
        name: 'IDX_FLOWS_PROJECT_CREATED',
        columnNames: ['projectId', 'createdAt'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('flows', 'IDX_FLOWS_PROJECT_CREATED');
    await queryRunner.query(`DROP INDEX IF EXISTS IDX_FLOWS_DEFINITION_GIN`);
    await queryRunner.dropIndex('flows', 'IDX_FLOWS_PROJECT_ACTIVE');
    await queryRunner.dropIndex('flows', 'IDX_FLOWS_PROJECT_ID');
    await queryRunner.dropForeignKey('flows', 'FK_FLOWS_PROJECT_ID');
    await queryRunner.dropTable('flows');
  }
}

