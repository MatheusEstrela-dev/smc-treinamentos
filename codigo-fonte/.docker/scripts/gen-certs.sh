#!/usr/bin/env bash
# ─────────────────────────────────────────────
# gen-certs.sh — Gera certificados mTLS para
# comunicação interna Laravel ↔ Bun SSR
#
# Uso: bash .docker/scripts/gen-certs.sh
# Saída: .docker/certs/{ca,server,client}.{pem,key}
# ─────────────────────────────────────────────
set -euo pipefail

CERTS_DIR=".docker/certs"
mkdir -p "$CERTS_DIR"

echo "[gen-certs] Gerando CA interna..."
openssl genrsa -out "$CERTS_DIR/ca.key" 4096 2>/dev/null
openssl req -new -x509 -days 3650 \
  -key "$CERTS_DIR/ca.key" \
  -out "$CERTS_DIR/ca.pem" \
  -subj "/C=BR/ST=MG/O=SMC/CN=smc-internal-ca" 2>/dev/null
echo "[gen-certs] CA criada."

echo "[gen-certs] Gerando certificado do servidor (Laravel)..."
openssl genrsa -out "$CERTS_DIR/server.key" 4096 2>/dev/null
openssl req -new \
  -key "$CERTS_DIR/server.key" \
  -out "$CERTS_DIR/server.csr" \
  -subj "/C=BR/ST=MG/O=SMC/CN=laravel" 2>/dev/null
openssl x509 -req -days 365 \
  -in "$CERTS_DIR/server.csr" \
  -CA "$CERTS_DIR/ca.pem" \
  -CAkey "$CERTS_DIR/ca.key" \
  -CAcreateserial \
  -out "$CERTS_DIR/server.pem" 2>/dev/null
echo "[gen-certs] Certificado do servidor criado."

echo "[gen-certs] Gerando certificado do cliente (Bun SSR)..."
openssl genrsa -out "$CERTS_DIR/client.key" 4096 2>/dev/null
openssl req -new \
  -key "$CERTS_DIR/client.key" \
  -out "$CERTS_DIR/client.csr" \
  -subj "/C=BR/ST=MG/O=SMC/CN=bun-ssr" 2>/dev/null
openssl x509 -req -days 365 \
  -in "$CERTS_DIR/client.csr" \
  -CA "$CERTS_DIR/ca.pem" \
  -CAkey "$CERTS_DIR/ca.key" \
  -CAcreateserial \
  -out "$CERTS_DIR/client.pem" 2>/dev/null
echo "[gen-certs] Certificado do cliente criado."

# Permissões seguras nas chaves privadas
chmod 600 "$CERTS_DIR"/*.key

# Limpar CSRs temporários
rm -f "$CERTS_DIR"/*.csr "$CERTS_DIR"/*.srl

echo ""
echo "[gen-certs] Certificados gerados em $CERTS_DIR/"
ls -la "$CERTS_DIR/"
echo ""
echo "[gen-certs] Adicione ao .gitignore:"
echo "  .docker/certs/*.key"
echo "  .docker/certs/*.pem"
