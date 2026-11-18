-- Reconcile manually added column
ALTER TABLE "OrdemServico"
ADD COLUMN "ativo" BOOLEAN NOT NULL DEFAULT true;