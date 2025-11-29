import { useState, useEffect, useCallback } from 'react'

function Calculator() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState(null)
  const [operation, setOperation] = useState(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const [history, setHistory] = useState('')

  const inputDigit = useCallback((digit) => {
    if (waitingForOperand) {
      setDisplay(digit)
      setWaitingForOperand(false)
    } else {
      setDisplay(display === '0' ? digit : display + digit)
    }
  }, [display, waitingForOperand])

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.')
      setWaitingForOperand(false)
      return
    }
    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }, [display, waitingForOperand])

  const clear = useCallback(() => {
    setDisplay('0')
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(false)
    setHistory('')
  }, [])

  const clearEntry = useCallback(() => {
    setDisplay('0')
  }, [])

  const toggleSign = useCallback(() => {
    const value = parseFloat(display)
    setDisplay(String(value * -1))
  }, [display])

  const inputPercent = useCallback(() => {
    const value = parseFloat(display)
    setDisplay(String(value / 100))
  }, [display])

  const performOperation = useCallback((nextOperation) => {
    const inputValue = parseFloat(display)

    if (previousValue === null) {
      setPreviousValue(inputValue)
      setHistory(`${inputValue} ${nextOperation}`)
    } else if (operation) {
      const currentValue = previousValue || 0
      let result

      switch (operation) {
        case '+':
          result = currentValue + inputValue
          break
        case '−':
          result = currentValue - inputValue
          break
        case '×':
          result = currentValue * inputValue
          break
        case '÷':
          result = inputValue !== 0 ? currentValue / inputValue : 'Error'
          break
        default:
          result = inputValue
      }

      if (result === 'Error') {
        setDisplay('Error')
        setPreviousValue(null)
        setHistory('')
      } else {
        setDisplay(String(parseFloat(result.toFixed(10))))
        setPreviousValue(result)
        setHistory(`${result} ${nextOperation}`)
      }
    }

    setWaitingForOperand(true)
    setOperation(nextOperation)
  }, [display, operation, previousValue])

  const calculate = useCallback(() => {
    if (operation === null || previousValue === null) return

    const inputValue = parseFloat(display)
    let result

    switch (operation) {
      case '+':
        result = previousValue + inputValue
        break
      case '−':
        result = previousValue - inputValue
        break
      case '×':
        result = previousValue * inputValue
        break
      case '÷':
        result = inputValue !== 0 ? previousValue / inputValue : 'Error'
        break
      default:
        return
    }

    if (result === 'Error') {
      setDisplay('Error')
    } else {
      setDisplay(String(parseFloat(result.toFixed(10))))
    }
    
    setHistory(`${previousValue} ${operation} ${inputValue} =`)
    setPreviousValue(null)
    setOperation(null)
    setWaitingForOperand(true)
  }, [display, operation, previousValue])

  const backspace = useCallback(() => {
    if (display.length === 1 || (display.length === 2 && display[0] === '-')) {
      setDisplay('0')
    } else {
      setDisplay(display.slice(0, -1))
    }
  }, [display])

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        inputDigit(e.key)
      } else if (e.key === '.') {
        inputDecimal()
      } else if (e.key === '+') {
        performOperation('+')
      } else if (e.key === '-') {
        performOperation('−')
      } else if (e.key === '*') {
        performOperation('×')
      } else if (e.key === '/') {
        e.preventDefault()
        performOperation('÷')
      } else if (e.key === 'Enter' || e.key === '=') {
        calculate()
      } else if (e.key === 'Escape') {
        clear()
      } else if (e.key === 'Backspace') {
        backspace()
      } else if (e.key === '%') {
        inputPercent()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [inputDigit, inputDecimal, performOperation, calculate, clear, backspace, inputPercent])

  const Button = ({ onClick, className = '', children, label }) => (
    <button 
      className={`calc-btn ${className}`}
      onClick={onClick}
      aria-label={label || children}
    >
      {children}
    </button>
  )

  const formatDisplay = (value) => {
    if (value === 'Error') return value
    const num = parseFloat(value)
    if (isNaN(num)) return value
    
    // Format with thousand separators for the integer part
    const parts = value.split('.')
    const intPart = parts[0]
    const decPart = parts[1]
    
    const formattedInt = parseInt(intPart).toLocaleString('en-US')
    
    if (decPart !== undefined) {
      return `${formattedInt}.${decPart}`
    }
    if (value.endsWith('.')) {
      return `${formattedInt}.`
    }
    return formattedInt
  }

  return (
    <div className="calculator">
      <div className="calculator-header">
        <span className="calculator-title">Testcalc</span>
        <div className="window-controls">
          <span className="control close"></span>
          <span className="control minimize"></span>
          <span className="control maximize"></span>
        </div>
      </div>
      
      <div className="display-container">
        <div className="history">{history}</div>
        <div className="display" title={display}>
          {formatDisplay(display)}
        </div>
      </div>

      <div className="keypad">
        <Button onClick={clear} className="fn">AC</Button>
        <Button onClick={clearEntry} className="fn">CE</Button>
        <Button onClick={backspace} className="fn">⌫</Button>
        <Button onClick={() => performOperation('÷')} className={`op ${operation === '÷' ? 'active' : ''}`}>÷</Button>

        <Button onClick={() => inputDigit('7')}>7</Button>
        <Button onClick={() => inputDigit('8')}>8</Button>
        <Button onClick={() => inputDigit('9')}>9</Button>
        <Button onClick={() => performOperation('×')} className={`op ${operation === '×' ? 'active' : ''}`}>×</Button>

        <Button onClick={() => inputDigit('4')}>4</Button>
        <Button onClick={() => inputDigit('5')}>5</Button>
        <Button onClick={() => inputDigit('6')}>6</Button>
        <Button onClick={() => performOperation('−')} className={`op ${operation === '−' ? 'active' : ''}`}>−</Button>

        <Button onClick={() => inputDigit('1')}>1</Button>
        <Button onClick={() => inputDigit('2')}>2</Button>
        <Button onClick={() => inputDigit('3')}>3</Button>
        <Button onClick={() => performOperation('+')} className={`op ${operation === '+' ? 'active' : ''}`}>+</Button>

        <Button onClick={toggleSign} className="special">±</Button>
        <Button onClick={() => inputDigit('0')}>0</Button>
        <Button onClick={inputDecimal} className="special">.</Button>
        <Button onClick={calculate} className="equals">=</Button>
      </div>
    </div>
  )
}

export default Calculator


