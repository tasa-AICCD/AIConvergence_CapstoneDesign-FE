import { useEffect, useRef, useState } from 'react'
import {
  analyzeRoadPhoto,
  MAX_LOCATION_LENGTH,
  MAX_PHOTO_BYTES,
  MAX_PHOTO_PIXELS,
} from '../api/roadAnalysis.js'
import DetectionPreview from '../component/DetectionPreview.jsx'
import './MainPage.css'

const resultSections = [
  ['결함 탐지', '파손 유형과 사진 속 탐지 위치'],
  ['판단 근거', '탐지 영역과 모델 신뢰도'],
  ['위치 정보', '입력한 도로명'],
  ['대응 안내', '운전자 주의 사항과 현장 점검 안내'],
]

function MainPage() {
  const [photo, setPhoto] = useState(null)
  const [roadName, setRoadName] = useState('')
  const [inputError, setInputError] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [analysisError, setAnalysisError] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const resultsRef = useRef(null)

  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setAnalysis(null)
    setAnalysisError('')
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setPhoto(null)
      setInputError('JPG 또는 PNG 사진을 선택해 주세요.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setPhoto(null)
      setInputError('10MB 이하의 사진을 선택해 주세요.')
      event.target.value = ''
      return
    }

    setInputError('')
    setPhoto({ file, url: URL.createObjectURL(file) })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!photo) {
      setInputError('분석할 도로 사진을 선택해 주세요.')
      return
    }

    if (isAnalyzing) return

    const location = roadName.trim()
    setAnalysis(null)
    setAnalysisError('')
    setIsAnalyzing(true)

    try {
      const image = await createImageBitmap(photo.file).catch(() => {
        throw new Error('사진 파일을 열 수 없습니다.')
      })
      const pixels = image.width * image.height
      image.close()

      if (pixels > MAX_PHOTO_PIXELS) {
        throw new Error('2,400만 화소 이하의 사진을 선택해 주세요.')
      }

      const result = await analyzeRoadPhoto(photo.file, location)
      console.info('성공적으로 전송됨')
      setAnalysis({ result, location })
      resultsRef.current?.focus()
    } catch (error) {
      setAnalysisError(error.message)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const resultDetails = analysis && [
    analysis.result.detections.length ? `결함 ${analysis.result.detections.length}건 탐지` : '탐지된 결함 없음',
    analysis.result.detections.length
      ? <ul>{analysis.result.detections.map(({ label, score }, index) => (
        <li key={index}>{index + 1}. {label} · {(score * 100).toFixed(1)}%</li>
      ))}</ul>
      : '표시할 모델 점수 없음',
    analysis.location || '입력한 도로명 없음',
    <ul>
      <li>운전자 안내 {analysis.result.driver_guidance || '없음'}</li>
      <li>현장 점검 안내 {analysis.result.inspection_guidance || '없음'}</li>
    </ul>,
  ]

  return (
    <main className="dashboard page-container" id="main-content">
      <header className="dashboard-header">
        <h1>도로 사진 분석</h1>
        <p>도로 사진에서 결함을 찾고 위치와 대응 정보를 확인합니다.</p>
      </header>

      <div className="analysis-layout">
        <section className="panel" id="analysis-input" aria-labelledby="input-title">
          <h2 id="input-title">분석 입력</h2>
          <form className="analysis-form" onSubmit={handleSubmit}>
            <div className="upload">
              <input
                id="road-photo"
                className="upload-input"
                type="file"
                disabled={isAnalyzing}
                accept="image/jpeg,image/png"
                aria-describedby={inputError ? 'photo-format photo-error' : 'photo-format'}
                aria-invalid={Boolean(inputError)}
                onChange={handlePhotoChange}
              />
              <label className="upload-label" htmlFor="road-photo">
                <strong>{photo ? '도로 사진 변경' : '+ 도로 사진 업로드'}</strong>
                <span id="photo-format">JPG · PNG</span>
              </label>
              {photo && <p className="file-name">{photo.file.name}</p>}
              {inputError && <p id="photo-error" className="input-error" role="alert">{inputError}</p>}
            </div>

            <div className="field">
              <label htmlFor="road-name">도로명·촬영 위치 입력 (선택)</label>
              <input
                id="road-name"
                name="roadName"
                maxLength={MAX_LOCATION_LENGTH}
                disabled={isAnalyzing}
                placeholder="도로명 또는 촬영 위치 입력"
                value={roadName}
                onChange={(event) => setRoadName(event.target.value)}
              />
            </div>

            <button type="submit" disabled={isAnalyzing}>
              {isAnalyzing ? '분석 중…' : '분석하기'}
            </button>
            {analysisError && <p className="input-error" role="alert">{analysisError}</p>}
          </form>
        </section>

        <section className="panel preview-panel" aria-labelledby="preview-title">
          <h2 id="preview-title">업로드한 사진 · 탐지 위치</h2>
          <div className="photo-preview">
            {analysis && <DetectionPreview result={analysis.result} />}
            {!analysis && photo && <img className="uploaded-photo" src={photo.url} alt="업로드한 도로 사진" />}
            {!photo && <p>사진을 업로드하면 여기에 표시됩니다.</p>}
          </div>
        </section>
      </div>

      <section className="panel results-panel" id="analysis-results" aria-labelledby="results-title">
        <h2 id="results-title" ref={resultsRef} tabIndex={-1}>
          분석 결과
        </h2>
        <p className="results-status" role="status">
          {analysis ? analysis.result.summary || '분석이 완료되었습니다.' : '분석 결과가 여기에 표시됩니다.'}
        </p>
        <dl className="result-grid">
          {resultSections.map(([title, description], index) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{analysis ? resultDetails[index] : description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  )
}

export default MainPage
