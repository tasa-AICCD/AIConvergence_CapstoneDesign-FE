export const MAX_PHOTO_BYTES = 10_000_000
export const MAX_PHOTO_PIXELS = 24_000_000
export const MAX_LOCATION_LENGTH = 100

export async function analyzeRoadPhoto(file, location) {
  const query = location ? `?${new URLSearchParams({ location })}` : ''
  let response

  try {
    response = await fetch(`/api/detect${query}`, {
      method: 'POST',
      headers: { 'Content-Type': file.type },
      body: file,
    })
  } catch {
    throw new Error('AI 서버에 연결할 수 없습니다.')
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof result?.detail === 'string'
      ? result.detail
      : `AI 분석 요청에 실패했습니다 (HTTP ${response.status}).`)
  }

  if (!result?.image_data_url || !Number.isFinite(result.width) || result.width <= 0
    || !Number.isFinite(result.height) || result.height <= 0 || !Array.isArray(result.detections)) {
    throw new Error('AI 서버에서 분석 결과를 읽을 수 없습니다.')
  }

  return result
}
