// Written by sdk/generate.py from the API's openapi.json. Do not edit.
export const calls = {
  "searchMany": {
    "method": "GET",
    "path": "/v1/search/many"
  },
  "getProfile": {
    "method": "GET",
    "path": "/v1/profile"
  },
  "getProfiles": {
    "method": "GET",
    "path": "/v1/profiles"
  },
  "listPosts": {
    "method": "GET",
    "path": "/v1/posts"
  },
  "getPost": {
    "method": "GET",
    "path": "/v1/post"
  },
  "getProduct": {
    "method": "GET",
    "path": "/v1/product"
  },
  "listComments": {
    "method": "GET",
    "path": "/v1/comments"
  },
  "listConnections": {
    "method": "GET",
    "path": "/v1/connections"
  },
  "getRelation": {
    "method": "GET",
    "path": "/v1/relation"
  },
  "search": {
    "method": "GET",
    "path": "/v1/search"
  },
  "getTrending": {
    "method": "GET",
    "path": "/v1/trending"
  },
  "getTranscript": {
    "method": "GET",
    "path": "/v1/transcript"
  },
  "getVideo": {
    "method": "GET",
    "path": "/v1/video"
  },
  "getMedia": {
    "method": "GET",
    "path": "/v1/media"
  },
  "getCapabilities": {
    "method": "GET",
    "path": "/v1/capabilities"
  },
  "getJob": {
    "method": "GET",
    "path": "/v1/jobs/{job_id}"
  },
  "getUsage": {
    "method": "GET",
    "path": "/v1/usage"
  },
  "createTopUpLink": {
    "method": "POST",
    "path": "/v1/top-up-links",
    "body": true
  },
  "createBatch": {
    "method": "POST",
    "path": "/v1/batches",
    "body": true,
    "keyed": true
  },
  "listBatches": {
    "method": "GET",
    "path": "/v1/batches"
  },
  "getBatch": {
    "method": "GET",
    "path": "/v1/batches/{batch_id}"
  },
  "listBatchItems": {
    "method": "GET",
    "path": "/v1/batches/{batch_id}/items"
  },
  "stopBatch": {
    "method": "POST",
    "path": "/v1/batches/{batch_id}/stop"
  },
  "listAlerts": {
    "method": "GET",
    "path": "/v1/alerts"
  },
  "createAlert": {
    "method": "POST",
    "path": "/v1/alerts",
    "body": true
  },
  "previewAlert": {
    "method": "POST",
    "path": "/v1/alerts/preview",
    "body": true,
    "keyed": true
  },
  "listEvents": {
    "method": "GET",
    "path": "/v1/alerts/events"
  },
  "getAlert": {
    "method": "GET",
    "path": "/v1/alerts/{alert_id}"
  },
  "updateAlert": {
    "method": "PATCH",
    "path": "/v1/alerts/{alert_id}",
    "body": true
  },
  "deleteAlert": {
    "method": "DELETE",
    "path": "/v1/alerts/{alert_id}"
  },
  "testAlert": {
    "method": "POST",
    "path": "/v1/alerts/{alert_id}/test"
  }
};
