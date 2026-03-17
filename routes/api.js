'use strict';

const { ObjectId } = require('bson');

// Stockage en mémoire
const projects = {};

module.exports = function (app) {

  app.route('/api/issues/:project')

    .get(function (req, res) {
      let project = req.params.project;
      if (!projects[project]) projects[project] = [];

      // Filtrer selon les query params
      let filters = req.query;
      let issues = projects[project].filter(issue => {
        return Object.keys(filters).every(key => {
          return String(issue[key]) === String(filters[key]);
        });
      });

      res.json(issues);
    })

    .post(function (req, res) {
      let project = req.params.project;
      if (!projects[project]) projects[project] = [];

      let { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      let newIssue = {
        _id:         new ObjectId().toString(),
        issue_title,
        issue_text,
        created_by,
        assigned_to:  assigned_to  || '',
        status_text:  status_text  || '',
        created_on:   new Date().toISOString(),
        updated_on:   new Date().toISOString(),
        open:         true
      };

      projects[project].push(newIssue);
      res.json(newIssue);
    })

    .put(function (req, res) {
      let project = req.params.project;
      let { _id, ...fields } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      // Supprimer les champs vides
      Object.keys(fields).forEach(key => {
        if (fields[key] === '' || fields[key] === undefined) {
          delete fields[key];
        }
      });

      if (Object.keys(fields).length === 0) {
        return res.json({ error: 'no update field(s) sent', _id });
      }

      if (!projects[project]) {
        return res.json({ error: 'could not update', _id });
      }

      let index = projects[project].findIndex(i => i._id === _id);
      if (index === -1) {
        return res.json({ error: 'could not update', _id });
      }

      projects[project][index] = {
        ...projects[project][index],
        ...fields,
        updated_on: new Date().toISOString()
      };

      res.json({ result: 'successfully updated', _id });
    })

    .delete(function (req, res) {
      let project = req.params.project;
      let { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      if (!projects[project]) {
        return res.json({ error: 'could not delete', _id });
      }

      let index = projects[project].findIndex(i => i._id === _id);
      if (index === -1) {
        return res.json({ error: 'could not delete', _id });
      }

      projects[project].splice(index, 1);
      res.json({ result: 'successfully deleted', _id });
    });

};