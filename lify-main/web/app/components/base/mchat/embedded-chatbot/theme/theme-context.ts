import { createContext, useContext } from 'use-context-selector'
import { hexToRGBA } from './utils'

export class Theme {
  public chatColorTheme: string | null
  public chatColorThemeInverted: boolean

  // 主色：科技蓝（tailwind blue-600）
  public primaryColor = '#2563EB' // 默认主色

  // 头部背景（保持为字符串，和你现有用法一致）
  // 1) 纯色（默认更稳）
  public backgroundHeaderColorStyle = 'background-color: #2563EB'
  // 2) 如需渐变可改为：
  // public backgroundHeaderColorStyle = 'background-image: linear-gradient(90deg, #2563EB, #3B82F6)'

  public headerBorderBottomStyle = '' // 按你的要求，不加边框

  // 头部前景文字颜色
  public colorFontOnHeaderStyle = 'color: white'
  // 路径/面包屑之类的 class（保持原语义）
  public colorPathOnHeader = 'text-text-primary-on-surface'

  // 按钮默认背景（字符串形式，修正 color 拼接）
  public backgroundButtonDefaultColorStyle = 'background-color: #2563EB; color: white;'

  // 圆角背景块（如面板/浅底）
  public roundedBackgroundColorStyle = `background-color: ${hexToRGBA('#2563EB', 0.05)}`
  // 聊天气泡浅色底
  public chatBubbleColorStyle = `background-color: ${hexToRGBA('#2563EB', 0.12)}`
  public chatBubbleColor = hexToRGBA('#2563EB', 0.12)

  constructor(chatColorTheme: string | null = null, chatColorThemeInverted = false) {
    this.chatColorTheme = chatColorTheme
    this.chatColorThemeInverted = chatColorThemeInverted
    this.configCustomColor()
    this.configInvertedColor()
  }

  private configCustomColor() {
    // 若外部传了自定义主色，按该主色生成一套浅色系
    if (this.chatColorTheme && this.chatColorTheme.trim() !== '') {
      this.primaryColor = this.chatColorTheme
      // 头部默认用纯色，更通用稳定
      this.backgroundHeaderColorStyle = `background-color: ${this.primaryColor}`
      // 如需渐变，可替换为 background-image：
      // this.backgroundHeaderColorStyle = `background-image: linear-gradient(90deg, ${this.primaryColor}, ${hexToRGBA(this.primaryColor, 0.85)})`

      // 修正为有效的 CSS 片段：只放颜色值，不嵌套 "color: color: ..."
      this.backgroundButtonDefaultColorStyle = `background-color: ${this.primaryColor}; color: white;`

      // 浅底/气泡使用主色的低透明度
      this.roundedBackgroundColorStyle = `background-color: ${hexToRGBA(this.primaryColor, 0.05)}`
      this.chatBubbleColorStyle = `background-color: ${hexToRGBA(this.primaryColor, 0.12)}`
      this.chatBubbleColor = hexToRGBA(this.primaryColor, 0.12)
    }
  }

  private configInvertedColor() {
    if (this.chatColorThemeInverted) {
      // 反转：头部白底，文字用主色；不加边框、不加阴影（按你的要求）
      this.backgroundHeaderColorStyle = 'background-color: #FFFFFF'
      this.colorFontOnHeaderStyle = `color: ${this.primaryColor}`
      this.headerBorderBottomStyle = '' // 保持无边框
      // 如果 colorPathOnHeader 在你的系统中是类名而不是颜色值，请按需调整
      this.colorPathOnHeader = this.primaryColor
      // 按钮在反转模式下仍保持主色按钮 + 白字
      this.backgroundButtonDefaultColorStyle = `background-color: ${this.primaryColor}; color: white;`
    }
  }
}

export class ThemeBuilder {
  private _theme?: Theme
  private buildChecker = false

  public get theme() {
    if (!this._theme) this._theme = new Theme()
    return this._theme
  }

  public buildTheme(chatColorTheme: string | null = null, chatColorThemeInverted = false) {
    if (!this.buildChecker) {
      this._theme = new Theme(chatColorTheme, chatColorThemeInverted)
      this.buildChecker = true
      return
    }
    if (
      this.theme?.chatColorTheme !== chatColorTheme
      || this.theme?.chatColorThemeInverted !== chatColorThemeInverted
    ) {
      this._theme = new Theme(chatColorTheme, chatColorThemeInverted)
      this.buildChecker = true
    }
  }
}

const ThemeContext = createContext<ThemeBuilder>(new ThemeBuilder())
export const useThemeContext = () => useContext(ThemeContext)
