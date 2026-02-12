
#define BUFFER_SIZE 4000

static int upstream_buffer[BUFFER_SIZE];
static int downstream_buffer[BUFFER_SIZE];

static int measurement_count = 0;

void fluid_init()
{
	int ii;
	for (ii=0; ii<BUFFER_SIZE; ii++){
		upstream_buffer[ii] = 0;
		downstream_buffer[ii] = 0;
	}
	measurement_count = 0;
}

void fluid_capture_measurements(int *upstream, int *downstream)
{
	int ii;

	for( ii = 0 ; ii < BUFFER_SIZE ; ii++){
		upstream_buffer[ii] += upstream[ii];
		downstream_buffer[ii] += downstream[ii];
	}

	measurement_count++;
}

void fluid_update_state()
{
	int ii;
	for( ii = 0 ; ii < BUFFER_SIZE ; ii++){
		upstream_buffer[ii] /= measurement_count;
		downstream_buffer[ii] /= measurement_count;
	}

	measurement_count = 0;

	// Finds peak
	int max_index = 0;
	int max_value = -10000;
	for(ii = 1900; ii < 2500 ; ii ++){
		if(adc_data_channel2a[ii] > max_value){
			max_value = adc_data_channel2a[ii];
			max_index = ii;
		}
	}

	// Creates dynamic window
	window_start = max_index - WINDOW_HALF_LENGTH - 25;
	window_end = max_index + WINDOW_HALF_LENGTH - 25;

	// Calculates Flow
	flow_estimate_1 = estimate_flow(adc_data_channel2a, adc_data_channel1b, 4000, window_start, window_end, 1.0e6, 25e6, SOS);

	// Temporary correction
	flow_estimate_1.flow_gpm *= CORRECTION_FACTOR;

	for( i = 1 ; i < MA_NUMBER; i++){
		ma[i] = ma[i - 1];
	}
	ma[0] = flow_estimate_1.flow_gpm;

	flow_estimate_1.flow_gpm = 0;
	for( i = 0 ; i < MA_NUMBER ; i++ ){
		flow_estimate_1.flow_gpm += ma[i];
	}
	flow_estimate_1.flow_gpm /= MA_NUMBER;
}
