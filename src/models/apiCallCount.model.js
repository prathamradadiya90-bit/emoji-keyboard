import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';

const ApiCallCount = sequelize.define(
  'ApiCallCount',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    uid: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    apiCallCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'api_call_count',
    },
  },
  {
    tableName: 'api_call_counts',
    timestamps: true,
    paranoid: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['uid'],
        where: { deleted_at: null },
        name: 'api_call_counts_active_uid_unique',
      },
    ],
  }
);

export default ApiCallCount;
