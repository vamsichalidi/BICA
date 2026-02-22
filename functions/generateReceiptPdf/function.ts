{
  "name": "generateReceiptPdf",
  "entry": "index.ts",
  "automations": [
    {
      "type": "entity",
      "name": "on_service_order_paid",
      "description": "Auto-generate receipt PDF when ServiceOrder paymentStatus changes to paid",
      "entity_name": "ServiceOrder",
      "event_types": ["update"]
    }
  ]
}