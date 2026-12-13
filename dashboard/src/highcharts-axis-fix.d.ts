// Workaround for #25375: restores Axis plot band/line methods missing from
// highcharts.d.ts in v13.1.0. Remove after upgrading to the fixed release.
import type {
    AxisPlotBandsOptions,
    AxisPlotLinesOptions,
    PlotLineOrBand
} from 'highcharts';

declare module 'highcharts' {
    interface Axis {
        addPlotBand(
            options: AxisPlotBandsOptions
        ): (PlotLineOrBand|undefined);
        addPlotLine(
            options: AxisPlotLinesOptions
        ): (PlotLineOrBand|undefined);
        removePlotBand(id: string): void;
        removePlotLine(id: string): void;
    }
}