import './DetectionPreview.css'

export default function DetectionPreview({ result }) {
  const { width, height, detections } = result

  return (
    <div className="detection-image" style={{
      aspectRatio: width / height,
      maxWidth: 410 * width / height,
    }}>
      <img src={result.image_data_url} alt="AI 분석 이미지" />
      {detections.map(({ box, label }, index) => {
        const [x1, y1, x2, y2] = box
        return (
          <span key={index} className="detection-box" style={{
            left: `${x1 / width * 100}%`,
            top: `${y1 / height * 100}%`,
            width: `${(x2 - x1) / width * 100}%`,
            height: `${(y2 - y1) / height * 100}%`,
          }}>
            <span>{index + 1}. {label}</span>
          </span>
        )
      })}
    </div>
  )
}
