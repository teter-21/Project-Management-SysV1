import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';

const directions = [
  { name: 'up', icon: ArrowUp },
  { name: 'left', icon: ArrowLeft },
  { name: 'down', icon: ArrowDown },
  { name: 'right', icon: ArrowRight },
];

function SnakeControls({ onDirection, disabled }) {
  return (
    <div className="snake-touch-controls" aria-label="Touch direction controls">
      <p>Touch controls</p>
      <div className="snake-dpad">
        {directions.map(({ name, icon: Icon }) => (
          <button
            key={name}
            type="button"
            className={`snake-dpad-button snake-dpad-${name}`}
            aria-label={`Move ${name}`}
            disabled={disabled}
            onClick={() => onDirection(name)}
          >
            <Icon size={22} strokeWidth={2.5} aria-hidden="true" />
          </button>
        ))}
        <span className="snake-dpad-center" aria-hidden="true" />
      </div>
    </div>
  );
}

export default SnakeControls;
