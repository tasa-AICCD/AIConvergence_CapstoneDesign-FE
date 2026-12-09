import './Header.css'

export default function Header() {
  return (
    <>
      <a className="skip-link" href="#main-content">본문 바로가기</a>
      <header className="site-header" id="top">
        <div className="site-bar page-container">
          <a className="site-name" href="#top">도로 결함 탐지</a>
          <nav className="site-nav" aria-label="페이지 메뉴">
            <a href="#analysis-input">분석 입력</a>
            <a href="#analysis-results">분석 결과</a>
          </nav>
        </div>
      </header>
    </>
  )
}
