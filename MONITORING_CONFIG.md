# Wizang Monitoring Configuration

Here are the exact details to create your uptime monitors in Better Stack.

## 1. Monitor: Core API (Enrichment)
This is your most critical endpoint. It powers the SDK and customer integrations.

*   **Monitor Type**: URL / HTTP(s)
*   **URL**: `https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1/v1-enrich`
*   **Method**: `POST`
*   **Body**: *(Leave empty)*
*   **Advanced Settings**:
    *   **Expected Status Code**: `401` (Unauthorized)
    *   **Why 401?**: Since this endpoint requires a valid `x-api-key`, a `401` response proves the server is **UP** and correctly rejecting unauthenticated requests. If it was down, you would get a `5xx` error or a Timeout. This allows free monitoring without using a real API key.

## 2. Monitor: Search API
This monitors your raw search capability.

*   **Monitor Type**: URL / HTTP(s)
*   **URL**: `https://fslxmffidlzbxyqhfvnv.supabase.co/functions/v1/v1-search`
*   **Method**: `POST`
*   **Advanced Settings**:
    *   **Expected Status Code**: `401`

## 3. Monitor: Website (Frontend)
Ensure customers can access the dashboard.

*   **Monitor Type**: URL / HTTP(s)
*   **URL**: `https://wizang.ai` (Replace with your actual Vercel/Netlify domain if different)
*   **Method**: `GET`
*   **Advanced Settings**:
    *   **Keyword Check**: "Wizang" (Optional - ensures the page renders correctly)
    *   **Expected Status Code**: `200`

## Summary of Monitors for Status Page

| Service Name | Monitor URL | Status to Expect |
| :--- | :--- | :--- |
| **API Engine** | `.../v1-enrich` | `401` (Healthy) |
| **Search Gateway** | `.../v1-search` | `401` (Healthy) |
| **Dashboard** | `wizang.ai` | `200` (Healthy) |

## How to Configure in Better Stack
1.  Click **"Create Monitor"**.
2.  Paste the **URL**.
3.  Change "Alert when status code is not" to allow `401` (for APIs).
    *   *Note*: By default tools expect `200`. You MUST change this setting for the API monitors, otherwise they will alert you falsely.
4.  Set check interval to **3 minutes** (good balance of speed vs. cost).
