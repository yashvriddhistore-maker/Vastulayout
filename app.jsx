const { useState, useEffect, useRef } = React;

const VASTU_ZONES = [
    { name: 'N', color: '#3b82f6' }, // Blue / Water
    { name: 'NNE', color: '#60a5fa' },
    { name: 'NE', color: '#93c5fd' },
    { name: 'ENE', color: '#34d399' }, // Green / Air
    { name: 'E', color: '#10b981' },
    { name: 'ESE', color: '#059669' },
    { name: 'SE', color: '#ef4444' }, // Red / Fire
    { name: 'SSE', color: '#f87171' },
    { name: 'S', color: '#fca5a5' },
    { name: 'SSW', color: '#facc15' }, // Yellow / Earth
    { name: 'SW', color: '#eab308' },
    { name: 'WSW', color: '#cbd5e1' }, // White/Space
    { name: 'W', color: '#94a3b8' },
    { name: 'WNW', color: '#64748b' },
    { name: 'NW', color: '#475569' },
    { name: 'NNW', color: '#3b82f6' },
];

const drawArcSlice = (cx, cy, radius, startAngle, endAngle) => {
    const startRad = (startAngle - 90) * Math.PI / 180;
    const endRad = (endAngle - 90) * Math.PI / 180;
    
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;
};

const App = () => {
    const [imageSrc, setImageSrc] = useState(null);
    const [center, setCenter] = useState({ x: 50, y: 50 }); // percentages
    const [rotation, setRotation] = useState(0); // degrees
    const [opacity, setOpacity] = useState(40); // 0-100 opacity for overlay
    const [scale, setScale] = useState(150); // size of the vastu grid

    const fileInputRef = useRef(null);
    const workspaceRef = useRef(null);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        if (window.feather) {
            window.feather.replace();
        }
    }, [imageSrc]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImageSrc(event.target.result);
                // Reset to default
                setCenter({x: 50, y: 50});
                setRotation(0);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageLoad = (e) => {
        setDimensions({
            width: e.target.clientWidth,
            height: e.target.clientHeight
        });
    };

    // Calculate dynamic radius based on image size to ensure it covers bounds
    const maxRadius = Math.max(dimensions.width, dimensions.height) * (scale / 100);

    // Compute pixel center based on percentage
    const cx = (center.x / 100) * dimensions.width;
    const cy = (center.y / 100) * dimensions.height;

    // Draggable center logic
    const handleCenterDrag = (e) => {
        if (!workspaceRef.current) return;
        const rect = workspaceRef.current.getBoundingClientRect();
        
        let newX = ((e.clientX - rect.left) / rect.width) * 100;
        let newY = ((e.clientY - rect.top) / rect.height) * 100;
        
        // Clamp bounds
        newX = Math.max(0, Math.min(100, newX));
        newY = Math.max(0, Math.min(100, newY));
        
        setCenter({ x: newX, y: newY });
    };

    const setupDrag = (e) => {
        e.preventDefault();
        document.addEventListener('mousemove', handleCenterDrag);
        document.addEventListener('mouseup', () => {
            document.removeEventListener('mousemove', handleCenterDrag);
        }, { once: true });
    };

    return (
        <div className="app-container">
            {/* Control Sidebar */}
            <aside className="sidebar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', background: 'var(--accent)', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                        <i data-feather="compass"></i>
                    </div>
                    <h1>Vastu Assistant</h1>
                </div>
                
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 16px 0', lineHeight: 1.5 }}>
                    Upload a floor plan and instantly generate the 16-zone MahaVastu projection grid.
                </p>

                <div className="panel-section">
                    <label>Floor Plan Layout</label>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        style={{ display: 'none' }} 
                    />
                    <div className="upload-box" onClick={handleUploadClick}>
                        <i data-feather="upload-cloud"></i>
                        <br/>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 500 }}>
                            {imageSrc ? 'Replace Layout' : 'Click to Upload Plan'}
                        </span>
                    </div>
                </div>

                {imageSrc && (
                    <>
                        <div className="panel-section">
                            <label>Grid Rotation (True North Axis)</label>
                            <div className="slider-group">
                                <input 
                                    type="range" min="-180" max="180" 
                                    value={rotation} 
                                    onChange={(e) => setRotation(parseFloat(e.target.value))} 
                                />
                                <span>{rotation}°</span>
                            </div>
                        </div>

                        <div className="panel-section">
                            <label>Overlay Opacity</label>
                            <div className="slider-group">
                                <input 
                                    type="range" min="0" max="100" 
                                    value={opacity} 
                                    onChange={(e) => setOpacity(parseInt(e.target.value))} 
                                />
                                <span>{opacity}%</span>
                            </div>
                        </div>

                        <div className="panel-section">
                            <label>Center Of Mass (X)</label>
                            <div className="slider-group">
                                <input 
                                    type="range" min="0" max="100" step="0.1"
                                    value={center.x} 
                                    onChange={(e) => setCenter({...center, x: parseFloat(e.target.value)})} 
                                />
                                <span>{center.x.toFixed(1)}%</span>
                            </div>
                        </div>

                        <div className="panel-section">
                            <label>Center Of Mass (Y)</label>
                            <div className="slider-group">
                                <input 
                                    type="range" min="0" max="100" step="0.1"
                                    value={center.y} 
                                    onChange={(e) => setCenter({...center, y: parseFloat(e.target.value)})} 
                                />
                                <span>{center.y.toFixed(1)}%</span>
                            </div>
                        </div>
                        
                        <div className="panel-section">
                            <label>Grid Scale Size</label>
                            <div className="slider-group">
                                <input 
                                    type="range" min="50" max="300" 
                                    value={scale} 
                                    onChange={(e) => setScale(parseInt(e.target.value))} 
                                />
                                <span>{scale}%</span>
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                            <button className="btn" onClick={() => window.print()}>
                                <i data-feather="printer"></i> Print / Export Report
                            </button>
                        </div>
                    </>
                )}
            </aside>

            {/* Canvas Area */}
            <main className="canvas-area">
                {!imageSrc && (
                    <div style={{ textAlign: 'center', opacity: 0.8, maxWidth: '400px' }}>
                        <i data-feather="image" style={{ width: '64px', height: '64px', margin: '0 auto 20px auto', display: 'block', color: 'var(--text-muted)' }}></i>
                        <h2 style={{ color: 'white', fontWeight: 600 }}>No Layout Uploaded</h2>
                        <p style={{ color: 'var(--text-muted)' }}>Use the panel on the left to upload your architectural floor plan to begin evaluating Vastu compliance.</p>
                        <button className="btn" style={{marginTop: '20px', width: 'auto', margin: '20px auto 0 auto', background: 'rgba(59, 130, 246, 0.2)', border: '1px solid var(--accent)'}} onClick={() => {
                            setImageSrc('../img/2d_riverside.svg'); 
                            setCenter({x: 50, y: 50}); 
                            setRotation(0);
                        }}>
                            Load Demo Floorplan
                        </button>
                    </div>
                )}
                
                {imageSrc && (
                    <div className="workspace" ref={workspaceRef} style={{ width: dimensions.width || 'auto', height: dimensions.height || 'auto' }}>
                        <img 
                            src={imageSrc} 
                            alt="Loaded Floor Plan" 
                            onLoad={handleImageLoad}
                            style={{ opacity: opacity < 80 ? 1 : 0.6 }} 
                        />
                        
                        {dimensions.width > 0 && (
                            <>
                                {/* SVG Vastu Overlay Layer */}
                                <svg className="svgo-layer" viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}>
                                    <g transform={`rotate(${rotation}, ${cx}, ${cy})`}>
                                        {/* 16 Vastu Zones Slices */}
                                        {VASTU_ZONES.map((zone, i) => {
                                            const sliceAngle = 360 / 16; // 22.5
                                            const startAngle = i * sliceAngle - (sliceAngle / 2);
                                            const endAngle = i * sliceAngle + (sliceAngle / 2);
                                            const pathData = drawArcSlice(cx, cy, maxRadius, startAngle, endAngle);
                                            
                                            // Text label position styling
                                            const textRad = maxRadius * 0.9;
                                            const textAngle = startAngle + (sliceAngle / 2);
                                            const tx = cx + textRad * Math.cos((textAngle - 90) * Math.PI / 180);
                                            const ty = cy + textRad * Math.sin((textAngle - 90) * Math.PI / 180);

                                            return (
                                                <g key={zone.name}>
                                                    <path 
                                                        d={pathData} 
                                                        fill={zone.color} 
                                                        fillOpacity={opacity / 100} 
                                                        stroke="rgba(255,255,255,0.4)" 
                                                        strokeWidth="1.5" 
                                                        strokeDasharray="4 4"
                                                    />
                                                    <text 
                                                        x={tx} 
                                                        y={ty} 
                                                        fill="white" 
                                                        fontSize="18" 
                                                        fontWeight="800"
                                                        textAnchor="middle" 
                                                        alignmentBaseline="middle"
                                                        style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
                                                    >
                                                        {zone.name}
                                                    </text>
                                                </g>
                                            );
                                        })}

                                        {/* Center Brahma Sthan (Inner Core) */}
                                        <circle cx={cx} cy={cy} r={maxRadius * 0.15} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="3" />
                                        <circle cx={cx} cy={cy} r={maxRadius * 0.5} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeDasharray="8 8" />
                                        <circle cx={cx} cy={cy} r={maxRadius} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="3" />
                                    </g>
                                </svg>
                                
                                {/* Draggable COM Marker */}
                                <div 
                                    className="center-marker" 
                                    style={{ left: `${center.x}%`, top: `${center.y}%` }}
                                    onMouseDown={setupDrag}
                                    title="Drag to set Center of Mass"
                                >
                                    <div style={{ position: 'absolute', top: '-30px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#ef4444', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap', boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }}>
                                        Drag C.O.M
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
