import { useEffect, useRef, useState } from 'react'
import { analyzeRoadPhoto } from '../api/roadAnalysis.js'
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
  const [request, setRequest] = useState(null)
  const resultsRef = useRef(null)

  useEffect(() => {
    if (!photo) return
    return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setRequest(null)
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setPhoto(null)
      setInputError('JPG 또는 PNG 사진을 선택해 주세요.')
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

    const formData = new FormData()
    formData.set('photo', photo.file)
    formData.set('roadName', roadName.trim())

    const response = await analyzeRoadPhoto(formData)
    console.info('성공적으로 전송됨 (모의 전송)')
    setRequest(response)
    resultsRef.current?.focus()
  }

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
              <label htmlFor="road-name">도로명 (선택)</label>
              <input
                id="road-name"
                name="roadName"
                placeholder="예: 테헤란로"
                value={roadName}
                onChange={(event) => setRoadName(event.target.value)}
              />
            </div>

            <button type="submit">분석하기</button>
          </form>
        </section>

        <section className="panel preview-panel" aria-labelledby="preview-title">
          <h2 id="preview-title">업로드한 사진 · 탐지 위치</h2>
          <div className="photo-preview">
            {photo
              ? <img src={photo.url} alt="업로드한 도로 사진" />
              : <p>사진을 업로드하면 여기에 표시됩니다.</p>}
          </div>
        </section>
      </div>

      <section className="panel results-panel" id="analysis-results" aria-labelledby="results-title">
        <h2 id="results-title" ref={resultsRef} tabIndex={-1}>분석 결과</h2>
        <p className="results-status" role="status">
          {request ? '분석 서비스 연결 후 탐지 결과를 확인할 수 있습니다.' : '분석 결과가 여기에 표시됩니다.'}
        </p>
        <dl className="result-grid">
          {resultSections.map(([title, description]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{title === '위치 정보' && request?.roadName ? request.roadName : description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  )
}

export default MainPage
