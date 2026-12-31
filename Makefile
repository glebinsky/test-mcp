# Makefile
.PHONY: deploy-secrets
deploy-secrets:
	@set -a; source .env; set +a; \
	kubectl -n mcp create secret mcp-secrets \
		--from-literal=FINNHUB_API_TOKEN="$$FINNHUB_API_TOKEN" \
		--from-literal=DATA_GOV_API_TOKEN="$$DATA_GOV_API_TOKEN" \
		--from-literal=REDIS_PASSWORD="$$REDIS_PASSWORD" \
		--dry-run=client -o yaml | kubectl apply -f -
