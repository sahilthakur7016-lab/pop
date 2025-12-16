"""Add missing features: password reset, soft delete, etc.

Revision ID: a1b2c3d4e5f6
Revises: 7ce896ad4753
Create Date: 2025-12-08 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'a1b2c3d4e5f6'
down_revision = '7ce896ad4753'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create password_reset_tokens table (if it doesn't exist)
    from sqlalchemy import inspect
    conn = op.get_bind()
    inspector = inspect(conn)
    existing_tables = inspector.get_table_names()
    
    if 'password_reset_tokens' not in existing_tables:
        op.create_table(
            'password_reset_tokens',
            sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
            sa.Column('token', sa.String(length=255), nullable=False),
            sa.Column('is_used', sa.Boolean(), nullable=False),
            sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
            sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
            sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
            sa.PrimaryKeyConstraint('id')
        )
        op.create_index(op.f('ix_password_reset_tokens_user_id'), 'password_reset_tokens', ['user_id'], unique=False)
        op.create_index(op.f('ix_password_reset_tokens_token'), 'password_reset_tokens', ['token'], unique=True)
    
    # Add soft delete fields to documents (if they don't exist)
    existing_columns = [col['name'] for col in inspector.get_columns('documents')]
    
    if 'is_deleted' not in existing_columns:
        op.add_column('documents', sa.Column('is_deleted', sa.Boolean(), nullable=False, server_default='false'))
        op.create_index(op.f('ix_documents_is_deleted'), 'documents', ['is_deleted'], unique=False)
    
    if 'deleted_at' not in existing_columns:
        op.add_column('documents', sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    # Remove soft delete fields from documents
    op.drop_index(op.f('ix_documents_is_deleted'), table_name='documents')
    op.drop_column('documents', 'deleted_at')
    op.drop_column('documents', 'is_deleted')
    
    # Drop password_reset_tokens table
    op.drop_index(op.f('ix_password_reset_tokens_token'), table_name='password_reset_tokens')
    op.drop_index(op.f('ix_password_reset_tokens_user_id'), table_name='password_reset_tokens')
    op.drop_table('password_reset_tokens')

