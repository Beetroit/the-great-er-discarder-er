// @ts-check

import                      './db.js';
import  { log, warn } from  './log.js';

export const tabStates = (function () {

  'use strict';

  var self = {

    DB_SERVER: 'tgd',
    DB_VERSION: '2',
    TAB_STATES: 'tabStates',
    FAVICONS: 'favicons',

    // getTabState: getTabState,
    // setTabState: setTabState,
    // removeTabState: removeTabState,
    clearTabStates: clearTabStates,
    getFavicon: getFavicon,
    setFavicon: setFavicon

  };

  const DB = globalThis.db;

  const noop = function() {};

  function getTabState(tabId, callback) {
    // log('getTabState', tabId);

    var server;

    getDb()
      .then(function (s) {
        server = s;
        return server.query(self.TAB_STATES).filter('id', tabId).execute();
      })
      .then(function (results) {
        callback(results.length > 0 ? results[0] : null);
      })
      .catch(function (e) {
        console.error(e);
      });
  }

  function setTabState(tabState) {
    // log('setTabState', tab.id);

    var server;

    //first check to see if session id already exists
    getDb()
      .then(function (s) {
        server = s;
        return server.query(self.TAB_STATES).filter('id', tabState.id).execute();
      })
      .then(function (result) {
        if (result.length > 0) {
          return server.update(self.TAB_STATES, tabState);
        } else {
          return server.add(self.TAB_STATES, tabState);
        }
      })
      .catch(function () {
        return server.update(self.TAB_STATES, tabState);
      })
      .catch(function (e) {
        console.error(e);
      });
  }

  function removeTabState(tabState, callback = noop) {
    warn('removeTabState', tabState.id);

    var server;

    getDb()
      .then(function (s) {
        server = s;
        return server.query(self.TAB_STATES).filter('id', tabState.id).execute();

      })
      .then(function (result) {
        if (result.length > 0) {
          server.remove(self.TAB_STATES, tabState.id);
        }
      })
      .then(function () {
        callback();
      })
      .catch(function (e) {
        console.error(e);
      });
  }

  function clearTabStates(callback = noop) {
    warn('clearTabStates');

    getDb()
      .then(function (server) {
        server.clear(self.TAB_STATES);
        callback();
      })
      .catch(function (e) {
        console.error(e);
      });
  }

  function getFavicon(url) {
    return getDb()
      .then(server => server.get(self.FAVICONS, url))
      .catch(e => {
        console.error(e);
        return null;
      });
  }

  function setFavicon(url, dataUrl) {
    return getDb()
      .then(server => server.update(self.FAVICONS, { url, dataUrl }))
      .catch(e => {
        console.error(e);
      });
  }

  // PRIVATE FUNCTIONS

  function getSchema () {
    return {
      [self.TAB_STATES]: {
        key: {
          keyPath: 'id'
        },
        indexes: {
          id: {}
        }
      },
      [self.FAVICONS]: {
        key: {
          keyPath: 'url'
        }
      }
    };
  }

  function getDb () {
    return DB.open({
      server: self.DB_SERVER,
      version: self.DB_VERSION,
      schema: getSchema
    });
  }

  return self;

}());
