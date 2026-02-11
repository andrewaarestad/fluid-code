# FLUID NMEA Sentence Spec

FLUID uses NMEA-style sentences to output a variety of data and debug messages.

## Sentence Structure

NMEA sentences are structured as follows:

`TAG[,field1 ... ,fieldN]*CS`

where:

* `TAG` indicates the type of sentence
	* Each tag begins with FLUID's proprietary marker: `$PFLD`
	* e.g. `$PFLDINFO`
* The sentence may contain a number of comma-separated items, referred to here as field1 - fieldN
* `CS` is a simple checksum that is the XOR of all bytes prior to the `*`, encoded in hex

## Sentence Types

1. $PFLDDATA
2. $PFLDINFO

## Sentence Type 1: $PFLDDATA

* Sender: P1, Blancett reader
* Description: Contains parseable measurement data

`$PFLDDATA,<type>,...`

The $PFLDDATA sentences all include a `type` field to indicate which data sentence subtype is being sent:

### $PFLDDATA Sentence Types

1.  P1 1Hz data
2.  


### $PFLDDATA Subtype 1: P1 1Hz Data

| Field Index | Description                |
|-------------|----------------------------|
| 0           | $PFLDDATA                  |
| 1           | 1 (subtype)                |
| 2           | Free Memory                |
| 3           | Particle ID                |
| 4           | Raw Timestamp              |
| 5           | Timestamp                  |
| 6           | Readings Version           |
| 7           | Raw Flow Rate              |
| 8           | Output Flow Rate           |
| 9           | Accumulation               |
| 10          | Signal Strength            |
| 11          | Signal Strength Metric     |
| 12          | Raw Temperature            |
| 13          | Output Temperature         |

## Sentence Type 2: $PFLDINFO

* Sender: P1
* Description