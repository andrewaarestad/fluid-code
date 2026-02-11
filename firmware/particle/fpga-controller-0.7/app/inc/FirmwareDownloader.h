#ifndef FPGAImageManager_h
#define FPGAImageManager_h

typedef enum {
	DOWNLOAD_STATE_FAILED,
	DOWNLOAD_STATE_NONE,
	DOWNLOAD_STATE_START,
	DOWNLOAD_STATE_GET_LINKS,
	DOWNLOAD_STATE_START_IMAGE_DOWNLOAD,
	DOWNLOAD_STATE_DOWNLOADING_IMAGE,
	DOWNLOAD_STATE_DOWNLOAD_IMAGE_FINISHED,
	DOWNLOAD_STATE_START_SREC_DOWNLOAD,
	DOWNLOAD_STATE_DOWNLOADING_SREC,
	DOWNLOAD_STATE_DOWNLOAD_SREC_FINISHED
} download_state_t;


/* _____CLASS DEFINITIONS____________________________________________________ */
/**
*/
class FirmwareDownloader
{
  public:
    FirmwareDownloader();

    void tick_1hz(void);
    void tick_loop(void);
    void checkForNewImage();

    download_state_t currentState();

    bool downloadDidStart();
    void clearDownloadDidStartFlag();

    bool downloadDidEnd();
    void clearDownloadDidEndFlag();

  private:

    void processStateDownloadStart();
    void processStateGetLinks();
    void processStateStartImageDownload();
    void processStateDownloadingImage();
    void processStateDownloadImageFinished();
    void processStateStartSrecDownload();
    void processStateDownloadingSrec();
    void processStateDownloadSrecFinished();
    void transitionToState(download_state_t state);

    void instrumentDownloadStats();

    void downloadChunk(bool *chunkValid, int *code, int *chunkLength, int bufferOffset);

    int seconds_until_next_fpgaImageCheck;

};


#endif
