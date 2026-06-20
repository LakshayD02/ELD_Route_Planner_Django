import React, { useRef, useEffect } from 'react';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import DownloadIcon from '@mui/icons-material/Download';
import { ACTIVITY_COLORS } from './theme';

/* ─── Canvas Drawing Function ─── */
function drawLogSheet(canvas, activities, dayIndex, isDark) {
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    const cols = 24;
    const rowHeight = 40;
    const colWidth = 35;
    const paddingLeft = 90;
    const paddingTop = 40;
    const paddingBottom = 10;

    const logicalWidth = cols * colWidth + paddingLeft + 30;
    const logicalHeight = rowHeight * 4 + paddingTop + paddingBottom;

    canvas.width = logicalWidth * dpr;
    canvas.height = logicalHeight * dpr;
    canvas.style.width = logicalWidth + 'px';
    canvas.style.height = logicalHeight + 'px';
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, logicalWidth, logicalHeight);

    // Colors based on theme
    const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const labelColor = isDark ? '#cbd5e1' : '#475569';
    const hourMarkColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)';

    ctx.strokeStyle = gridColor;
    ctx.fillStyle = textColor;
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.lineWidth = 1;

    // Draw vertical grid lines & time labels
    for (let i = 0; i <= cols; i++) {
        const x = paddingLeft + i * colWidth;

        // Thicker line at noon & midnight
        if (i === 0 || i === 12 || i === 24) {
            ctx.strokeStyle = hourMarkColor;
            ctx.lineWidth = 1.5;
        } else {
            ctx.strokeStyle = gridColor;
            ctx.lineWidth = 0.5;
        }

        ctx.beginPath();
        ctx.moveTo(x, paddingTop);
        ctx.lineTo(x, paddingTop + rowHeight * 4);
        ctx.stroke();

        // Time labels every 2 hours
        if (i % 2 === 0) {
            let label;
            if (i === 0) label = 'M';
            else if (i === 12) label = 'N';
            else if (i === 24) label = 'M';
            else if (i < 12) label = String(i);
            else label = String(i - 12);

            ctx.fillStyle = textColor;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.font = '600 10px Inter, system-ui, sans-serif';
            ctx.fillText(label, x, paddingTop - 8);
        }

        // Quarter-hour tick marks
        if (i < cols) {
            for (let q = 1; q <= 3; q++) {
                const qx = x + q * (colWidth / 4);
                ctx.strokeStyle = gridColor;
                ctx.lineWidth = 0.3;
                ctx.beginPath();
                const tickLen = q === 2 ? rowHeight * 4 : 6;
                ctx.moveTo(qx, paddingTop);
                ctx.lineTo(qx, paddingTop + tickLen);
                ctx.stroke();
            }
        }
    }

    // Row labels and horizontal lines
    const labels = ['Off Duty', 'Sleeper', 'Driving', 'On Duty'];
    const typeMapping = ['OFF_DUTY', 'SLEEPER', 'DRIVING', 'ON_DUTY'];

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    labels.forEach((label, idx) => {
        const y = paddingTop + idx * rowHeight;

        // Horizontal row line
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = idx === 0 ? 1.5 : 0.8;
        ctx.beginPath();
        ctx.moveTo(paddingLeft, y);
        ctx.lineTo(paddingLeft + cols * colWidth, y);
        ctx.stroke();

        // Row label text
        ctx.fillStyle = labelColor;
        ctx.font = '500 12px Inter, system-ui, sans-serif';
        ctx.fillText(label, paddingLeft - 12, y + rowHeight / 2);

        // Color indicator dot
        const colorInfo = ACTIVITY_COLORS[typeMapping[idx]];
        if (colorInfo) {
            ctx.beginPath();
            ctx.arc(paddingLeft - 75, y + rowHeight / 2, 4, 0, Math.PI * 2);
            ctx.fillStyle = colorInfo.main;
            ctx.fill();
        }
    });

    // Bottom boundary
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(paddingLeft, paddingTop + 4 * rowHeight);
    ctx.lineTo(paddingLeft + cols * colWidth, paddingTop + 4 * rowHeight);
    ctx.stroke();

    // Draw activity lines
    if (activities && activities.length > 0) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        activities.forEach((act, index) => {
            const start = act.start_minute / 60;
            const end = act.end_minute / 60;
            const xStart = paddingLeft + start * colWidth;
            const xEnd = paddingLeft + end * colWidth;

            const rowIndex = typeMapping.indexOf(act.type);
            if (rowIndex === -1) return;

            const yPos = paddingTop + rowIndex * rowHeight + rowHeight / 2;
            const colorInfo = ACTIVITY_COLORS[act.type];
            const lineColor = colorInfo ? colorInfo.main : '#888';

            // Draw activity line (thicker)
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(xStart, yPos);
            ctx.lineTo(xEnd, yPos);
            ctx.stroke();

            // Connect to previous activity with vertical line
            if (index > 0) {
                const prevAct = activities[index - 1];
                const prevRowIndex = typeMapping.indexOf(prevAct.type);
                if (prevRowIndex !== -1 && prevRowIndex !== rowIndex) {
                    const prevYPos = paddingTop + prevRowIndex * rowHeight + rowHeight / 2;
                    ctx.strokeStyle = lineColor;
                    ctx.lineWidth = 3.5;
                    ctx.beginPath();
                    ctx.moveTo(xStart, prevYPos);
                    ctx.lineTo(xStart, yPos);
                    ctx.stroke();
                }
            }
        });
    }
}

/* ─── Main EldLogs Component ─── */
function EldLogs({ logs, isDark = true }) {
    const canvasRefs = useRef([]);

    const downloadPng = (idx) => {
        const canvas = canvasRefs.current[idx];
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `ELD_Log_Day_${idx + 1}.png`;
        link.href = canvas.toDataURL('image/png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        if (logs && logs.length > 0) {
            logs.forEach((dayActivities, idx) => {
                const canvas = canvasRefs.current[idx];
                if (canvas) {
                    drawLogSheet(canvas, dayActivities, idx, isDark);
                }
            });
        }
    }, [logs, isDark]);

    if (!logs || logs.length === 0) return null;

    return (
        <Box sx={{ mt: 2 }}>
            <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={2}
                mb={3}
                sx={{
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    pb: 2,
                }}
            >
                {/* Title & Badge */}
                <Box display="flex" alignItems="center" gap={1.5}>
                    <Typography variant="h5" fontWeight="700" sx={{ fontSize: '1.25rem' }}>
                        📋 Daily ELD Log Sheets
                    </Typography>
                    <Chip
                        label={`${logs.length} Day${logs.length > 1 ? 's' : ''} Total`}
                        size="small"
                        sx={{
                            fontWeight: 600,
                            background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.08)',
                            color: '#818cf8',
                            border: '1px solid rgba(99,102,241,0.2)',
                        }}
                    />
                </Box>

                {/* Legend items inline */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: { xs: 1.5, sm: 2.5 },
                        flexWrap: 'nowrap',
                        overflowX: 'auto',
                        '&::-webkit-scrollbar': { display: 'none' },
                        msOverflowStyle: 'none',
                        scrollbarWidth: 'none',
                    }}
                >
                    {Object.entries(ACTIVITY_COLORS).map(([key, val]) => (
                        <Box key={key} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                            <Box sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                backgroundColor: val.main,
                                boxShadow: `0 0 8px ${val.main}55`,
                                flexShrink: 0,
                            }} />
                            <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                                {val.label}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Box>

            <Grid container spacing={3} sx={{ mt: 1 }}>
                {logs.map((day, idx) => {
                    const driveMin = day
                        .filter((a) => a.type === 'DRIVING')
                        .reduce((sum, a) => sum + (a.end_minute - a.start_minute), 0);
                    const onDutyMin = day
                        .filter((a) => a.type === 'ON_DUTY')
                        .reduce((sum, a) => sum + (a.end_minute - a.start_minute), 0);
                    const offDutyMin = day
                        .filter((a) => a.type === 'OFF_DUTY')
                        .reduce((sum, a) => sum + (a.end_minute - a.start_minute), 0);
                    const sleeperMin = day
                        .filter((a) => a.type === 'SLEEPER')
                        .reduce((sum, a) => sum + (a.end_minute - a.start_minute), 0);

                    const fmtH = (m) => (m / 60).toFixed(1);

                    return (
                        <Grid item xs={12} key={idx}>
                            <Paper
                                elevation={0}
                                className={`animate-fade-in-up delay-${Math.min(idx + 1, 5)}`}
                                sx={{
                                    p: { xs: 2, md: 4 },
                                    overflow: 'hidden',
                                    position: 'relative',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: isDark
                                            ? '0 12px 40px rgba(0,0,0,0.4)'
                                            : '0 12px 40px rgba(0,0,0,0.08)',
                                    },
                                }}
                                role="region"
                                aria-label={`ELD log for Day ${idx + 1}`}
                            >
                                {/* Day Header */}
                                <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} mb={2}>
                                    <Box display="flex" alignItems="center" gap={1.5}>
                                        <Box sx={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: '10px',
                                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#fff',
                                            fontWeight: 800,
                                            fontSize: '0.9rem',
                                        }}>
                                            {idx + 1}
                                        </Box>
                                        <Typography variant="h6" fontWeight="700">
                                            Day {idx + 1}
                                        </Typography>
                                    </Box>

                                    {/* Time Summary Chips */}
                                    <Box display="flex" gap={1} flexWrap="wrap" alignItems="center">
                                        <Chip size="small" label={`Drive ${fmtH(driveMin)}h`}
                                            sx={{ fontWeight: 600, bgcolor: `${ACTIVITY_COLORS.DRIVING.main}18`, color: ACTIVITY_COLORS.DRIVING.main, border: `1px solid ${ACTIVITY_COLORS.DRIVING.main}33` }}
                                        />
                                        <Chip size="small" label={`On-Duty ${fmtH(onDutyMin)}h`}
                                            sx={{ fontWeight: 600, bgcolor: `${ACTIVITY_COLORS.ON_DUTY.main}18`, color: ACTIVITY_COLORS.ON_DUTY.main, border: `1px solid ${ACTIVITY_COLORS.ON_DUTY.main}33` }}
                                        />
                                        <Chip size="small" label={`Off-Duty ${fmtH(offDutyMin)}h`}
                                            sx={{ fontWeight: 600, bgcolor: `${ACTIVITY_COLORS.OFF_DUTY.main}18`, color: ACTIVITY_COLORS.OFF_DUTY.main, border: `1px solid ${ACTIVITY_COLORS.OFF_DUTY.main}33` }}
                                        />
                                        {sleeperMin > 0 && (
                                            <Chip size="small" label={`Sleeper ${fmtH(sleeperMin)}h`}
                                                sx={{ fontWeight: 600, bgcolor: `${ACTIVITY_COLORS.SLEEPER.main}18`, color: ACTIVITY_COLORS.SLEEPER.main, border: `1px solid ${ACTIVITY_COLORS.SLEEPER.main}33` }}
                                            />
                                        )}
                                        <Tooltip title="Download PNG Chart">
                                            <IconButton
                                                onClick={() => downloadPng(idx)}
                                                size="small"
                                                sx={{
                                                    ml: 1,
                                                    color: isDark ? '#a5b4fc' : '#6366f1',
                                                    backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(99, 102, 241, 0.05)',
                                                    border: '1px solid',
                                                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(99, 102, 241, 0.1)',
                                                    borderRadius: '8px',
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(99, 102, 241, 0.1)',
                                                        transform: 'scale(1.05)',
                                                    }
                                                }}
                                            >
                                                <DownloadIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </Box>

                                <Divider sx={{ mb: 3 }} />

                                {/* Canvas */}
                                <Box
                                    sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        overflowX: 'auto',
                                        py: 1,
                                        '&::-webkit-scrollbar': { height: 6 },
                                        '&::-webkit-scrollbar-thumb': {
                                            background: isDark ? '#475569' : '#cbd5e1',
                                            borderRadius: 3,
                                        },
                                    }}
                                >
                                    <canvas
                                        ref={(el) => (canvasRefs.current[idx] = el)}
                                        aria-label={`ELD log graph for Day ${idx + 1}`}
                                        role="img"
                                    />
                                </Box>
                            </Paper>
                        </Grid>
                    );
                })}
            </Grid>
        </Box>
    );
}

export default EldLogs;