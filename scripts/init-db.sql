-- CredPal Database Initialization Script

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at);

-- Insert sample data
INSERT INTO transactions (id, amount, currency, type, description, status) VALUES
    ('550e8400-e29b-41d4-a716-446655440000', 50000.00, 'NGN', 'credit', 'Initial deposit', 'completed'),
    ('550e8400-e29b-41d4-a716-446655440001', 25000.00, 'NGN', 'debit', 'Transfer out', 'completed');

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO credpal;
```

### Step 2.4: Create .dockerignore

**`.dockerignore`**:
```
node_modules
npm-debug.log
.git
.gitignore
.env
.env.*
coverage
*.md
!README.md
docker-compose*.yml
Dockerfile*
.github
terraform
tests
*.test.js
.DS_Store