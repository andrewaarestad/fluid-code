const unirest = require('unirest');


export class ParticleInterface {

  public static triggerRefreshIpFunction = (particleId: string) => {
    return ParticleInterface.runParticleFunction(particleId, 'refreshIp');
  }

  public static getDeviceIp = (particleId: string) => {
    return ParticleInterface.getParticleVariable(particleId, 'ipAddress');
  }

  public static getDeviceInfo(particleId: string) {
    return new Promise((resolve,reject) => {
      if (particleId === null || particleId === undefined){
        reject({code: 500, error: 'Invalid particleId.'});
      } else {
        const URL = 'https://api.particle.io/v1/products/' + process.env.PARTICLE_PRODUCT_ID + '/devices/' + particleId;
        unirest.get(URL)
        .headers({Authorization: 'Bearer ' + process.env.PARTICLE_ACCESS_TOKEN})
        .end((response: any) =>{
          if (response.status === 404){
            resolve({});
          } else if (response.error){
            reject(response.error);
          } else if (response.statusCode !== 200){
            console.log('Failed: ', response);
            reject(new Error('Bad response: ' + JSON.stringify(response)));
          } else {
            //console.log("Particle DeviceInfo GET response: " + JSON.stringify(response));
            resolve(response.body);
          }
        });
      }
    });
  }


  private static getParticleVariable(particleId: string, variableName: string){
    return new Promise((resolve,reject) => {
      if (particleId === null || particleId === undefined){
        reject({code: 500, error: 'Invalid particleId.'});
      } else if (variableName === null || variableName === undefined){
        reject({code: 500, error: 'Invalid variable name.'});
      } else {
        const URL = 'https://api.particle.io/v1/products/' + process.env.PARTICLE_PRODUCT_ID + '/devices/' + particleId + '/' + variableName;
        unirest.get(URL)
        .headers({Authorization: 'Bearer ' + process.env.PARTICLE_ACCESS_TOKEN})
        .end((response: any) => {
          if (response.error){
            reject(response.error);
          } else if (response.statusCode !== 200){
            console.log('Particle API Failed: ', response);
            reject(new Error('Bad Particle API response: ' + JSON.stringify(response)));
          } else {
            //console.log('Particle Variable GET response: ' + JSON.stringify(response));
            resolve(response.body);
          }
        });
      }
    });
  }

  private static runParticleFunction(particleId: string, functionName: string, functionArgument?: string){
    return new Promise((resolve,reject) => {
      if (particleId === null || particleId === undefined){
        reject({code: 500, error: 'Invalid particleId.'});
      } else if (functionName === null || functionName === undefined){
        reject({code: 500, error: 'Invalid function name.'});
      } else {
        functionArgument = functionArgument || '';
        const URL = 'https://api.particle.io/v1/products/' + process.env.PARTICLE_PRODUCT_ID + '/devices/' + particleId + '/' + functionName;
        //console.log('Running particle function with URL: ' + URL);
        unirest.post(URL)
        .headers({Authorization: 'Bearer ' + process.env.PARTICLE_ACCESS_TOKEN})
        .send(JSON.stringify({
          arg: functionArgument
        }))
        .end((response: any) => {
          if (response.statusCode === 400){
            // 400 means that the device doesn't support this function
            reject({code: 400, error: 'Device does not support this function: ' + functionName});
          } else if (response.statusCode === 404){
            // 400 means that the device doesn't support this function
            reject({code: 404, error: 'Could not communciate with device.'});
          } else if (response.error){
            console.log('Error: ' + JSON.stringify(response));
            reject(response.error);
          } else if (response.statusCode !== 200){
            console.log('Failed: ', response);
            reject(new Error('Bad response: ' + JSON.stringify(response)));
          } else {
            //console.log('Particle Function Post response: ' + JSON.stringify(response));
            resolve(response.body);
          }
        });
      }
    });
  }

}
