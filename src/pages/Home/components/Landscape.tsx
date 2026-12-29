import cat from '../cat.svg'

// 用低分辨率坐标绘制像素山谷，装饰图不参与页面交互。
export default function Landscape() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 88" preserveAspectRatio="xMaxYMax slice" shapeRendering="crispEdges">
      <defs>
        <path id="cloud" fill="#fffef1" d="M0 12V9h4V6h6V2h4V0h9v3h4v4h6v2h4v3z"/>
        <path id="flower" fill="#fff9ce" d="M0 0h2v2h2v2H2v2H0V4h-2V2h2z"/>
      </defs>
      <path fill="#a2e1ff" d="M0 0h360v88H0z"/>
      <path fill="#ffed94" d="M282 10h12v2h4v4h3v12h-3v4h-4v2h-12v-2h-4v-4h-2V16h2v-4h4z"/>
      <use href="#cloud" x="181" y="15"/><use href="#cloud" x="257" y="25"/>
      <use href="#cloud" x="321" y="8"/><use href="#cloud" x="-18" y="3"/>
      <path fill="#78c6c6" d="M0 62h170v-5h13v-5h11v-5h8v-5h9v-4h13v5h9v6h10v6h34v-4h18v-6h12v-7h10v-5h16v5h9v6h18v44H0z"/>
      <path fill="#49ae89" d="M0 67h150v-5h60v-5h22v-5h13v-5h14v-4h12v5h10v6h11v6h30v-7h15v-5h10v-5h13v45H0z"/>
      <path fill="#a5df62" d="M0 57h14v4h20v4h33v4h70v-4h28v-4h24v4h31v4h39v-4h27v-4h46v-4h28v31H0z"/>
      <path fill="#65c254" d="M0 68h25v5h29v4h90v-4h22v-3h28v5h30v5h39v-4h25v-4h35v-5h37v21H0z"/>
      <path fill="#398b59" d="M245 74h52v3h-52z"/>
      <path fill="#202735" d="M256 58h28v8h6v-6h7v10h-4v4h-39V62h2z"/>
      <path fill="#ff9949" d="M258 60h24v8h10v-6h3v6h-4v4h-35v-8h2z"/>
      <image href={cat} x="246" y="31" width="44" height="36"/>
      {[14, 72, 155, 202, 232, 311, 340].map((x, index) => (
        <use key={x} href="#flower" x={x} y={70 + (index * 7) % 13}/>
      ))}
    </svg>
  )
}
