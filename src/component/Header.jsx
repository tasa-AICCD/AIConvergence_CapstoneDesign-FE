import './Header.css'

export default function Header() {
  return (
    <>
      <a className="skip-link" href="#main-content">본문 바로가기</a>
      <header className="site-header" id="top">
        <div className="site-bar page-container">
          <a className="site-name" href="#top">도로 결함 탐지</a>
        </div>
      </header>
    </>
  )
}
