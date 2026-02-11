import {ApplicationRef, Component, NgZone} from '@angular/core';
import { NavParams, LoadingController } from 'ionic-angular';

import { FlowService } from '../../providers/flow-service/flow-service';
import {MeterService} from "../../providers/meter-service/meter-service";
// import Timer = NodeJS.Timer;
import {Meter} from "../../models/server/meter";
import {
  IExtendedReadingsPacket,
  StreamingService
} from "../../providers/streaming-service/streaming-service";


declare const c3: any;

@Component({
  templateUrl: 'realtime.html',
  providers: [FlowService]
})
export class RealtimePage {
  meter: Meter;
  chart: any;
  xAxisName: string = "time";
  yAxisName: string = 'Flow (gallons / minute)';
  currentFlowRateNumberUnadjusted: number = 0;
  currentFlowRate: string = "-";
  currentTemperature: string = "-";
  currentSignalStrength: string = "-";
  // lastDataRequestStart: number;
  // lastDataRequestEnd: number;
  chartTimespan: number = 60 * 1000; // one minute
  chartMaxDataPoints: number = 15;
  chartUpdateRate: number = 2500; // every three seconds
  showChart: boolean = true;
  isMeterOnline: boolean | undefined = true;
  isRealtimeSupported: boolean = true;
  isMeterUnreachable: boolean = false;
  // chartUpdateTimerHandle: Timer | null;
  currentBiasAdjustment = 0;
  currentAccumulator: string = "-";

  constructor(navParams: NavParams, private myZone: NgZone, private appRef: ApplicationRef,
              private loadingCtrl: LoadingController, private meterService: MeterService,
              private streamingService: StreamingService) {

    this.meter = navParams.get('meter');
    
    // this.chartUpdateTimerHandle = null;
    
    streamingService.packetListener = this;
  }

  ionViewDidEnter() {
    console.log("realtime: ionViewDidEnter");

    this.isMeterOnline = this.meter.online;

    // If meter is offline, show offline message and don't create chart
    if (!this.meter.online) {
      this.showChart = false;
      return;
    }

    if (this.meter.id === undefined){
      console.log("Meter was not saved to server, unable to load realtime data.");
    } else if (StreamingService.isSocketsSupported()){
      console.log("Sockets are supported, loading meter IP.");


      let loading = this.loadingCtrl.create({});
      loading.present();
      this.buildChartAndInitialData();

      this.meterService.getMeterIp(this.meter.id)
      .then(ip => {
        console.log("Fetched meter ip: " + ip + ", connecting to socket...");
        return this.streamingService.connectMeterSocket(ip, 6123);
      })
      .then(() => {

        this.showChart = true;
        return loading.dismiss();
      })
      .catch(err => {
        this.isMeterUnreachable = true;
        this.showChart = false;
        console.log("Error: " + err);
        loading.dismiss();
      })
    } else {
      this.isRealtimeSupported = false;
      this.showChart = false;
      console.log("Sockets not supported.");
    }
  }

  ionViewWillLeave() {
    console.log("ionViewWillLeave");
    this.appRef.tick();
    this.streamingService.stop();
  }

  extendedReadingsPacketReceived(packet: IExtendedReadingsPacket){
    this.currentFlowRateNumberUnadjusted = packet.flowRate;

    this.currentAccumulator = packet.accumulation.toString();

    // Convert C to F
    packet.temperature = packet.temperature * 1.8 + 32;


    this.myZone.run(() => {
      this.currentFlowRate = packet.flowRate.toFixed(1);
      this.currentTemperature = packet.temperature.toFixed(1);
      this.currentSignalStrength = packet.signalStrength.toFixed(0);

      this.addDataPointToChart(new Date().getTime(), packet.flowRate);
    });
  }





  buildChartAndInitialData(){
    const initialData = [];
    const initialTimestamps = [];
    for (let ii=0; ii<120; ii++){
      initialData.push(0);
      initialTimestamps.push(ii);
    }
    this.generateChart(initialTimestamps, initialData);
  }

  generateChart(initialTimestamps: any, initialData: any) {

    this.chart = c3.generate({
      bindto: '#chart',
      data: {
        x: this.xAxisName,
        type: 'line',
        columns: [
          this.formatDataWithXAxisName(initialTimestamps),
          this.formatDataWithYAxisName(initialData)
        ],
        colors: {
          [this.yAxisName]: '#00bdf4'
        }
      },
      transition: {
        duration: 0
      },
      axis: {
        x: {
          show: false,
          tick: {
            count: 5
          }
        },
        y: {
          show: true,
          default: [0, 15],
          min: 0,
          max: 10
        }
      },
      tooltip: {
        show: false
      },
      point: {
        //show: false
        r: 1.5
      }
    });
  }

  addDataPointToChart(timestamp: number, flowRate: number){

    this.chart.flow({
      columns: [
        this.formatDataWithXAxisName([timestamp]),
        this.formatDataWithYAxisName([flowRate])
      ],
      //length: 0,
      duration: 500
    });
  }

  formatDataWithXAxisName(data: number[]) {
    const formatted: any[] = [this.xAxisName];
    return formatted.concat(data);
  }

  formatDataWithYAxisName(data: number[]) {
    const formatted: any[] = [this.yAxisName];
    return formatted.concat(data);
  }

}

