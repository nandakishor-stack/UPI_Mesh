package com.demo.upimesh;

import com.demo.upimesh.model.Transaction;
import com.demo.upimesh.service.BridgeIngestionService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BridgeIngestionResultTest {

    @Test
    void ingestionResultReflectsRejectedLedgerTransaction() {
        Transaction transaction = new Transaction();
        transaction.setId(7L);
        transaction.setStatus(Transaction.Status.REJECTED);

        BridgeIngestionService.IngestResult result =
                BridgeIngestionService.IngestResult.recorded("packet-hash", transaction);

        assertEquals("REJECTED", result.outcome());
        assertEquals(7L, result.transactionId());
    }
}
