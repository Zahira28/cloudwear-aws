USE cloudwear_db;

INSERT INTO users (
    username,
    email,
    password_hash
)
VALUES (
    'Development User',
    'dev@cloudwear.example',
    'DISABLED_DEVELOPMENT_ACCOUNT'
)
ON DUPLICATE KEY UPDATE
    username = 'Development User';

SELECT id, username, email
FROM users
WHERE email = 'dev@cloudwear.example';