#!/bin/bash

# Exit on error
set -e

# Create certs directory if it doesn't exist
mkdir -p certs

# Generate a self-signed certificate
openssl req -x509 \
  -newkey rsa:4096 \
  -keyout certs/key.pem \
  -out certs/cert.pem \
  -days 365 \
  -nodes \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"

# Set proper permissions
chmod 400 certs/key.pem
chmod 444 certs/cert.pem

echo "Self-signed certificate generated successfully in certs/ directory"
